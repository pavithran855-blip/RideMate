from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_driver
from app.auth.jwt_handler import create_access_token
from app.auth.security import hash_password, verify_password
from app.database import get_db
from app.models.driver import Driver
from app.models.ride import Ride
from app.schemas.driver_schema import (
    DriverAvailabilityUpdate,
    DriverCreate,
    DriverLocationUpdate,
    DriverLogin,
    DriverResponse,
    DriverTokenResponse,
)
from app.schemas.ride_schema import RideResponse, DriverInfo

router = APIRouter(prefix="/driver", tags=["drivers"])


def _driver_response(driver: Driver) -> DriverResponse:
    return DriverResponse.model_validate(driver)


def _token_response(driver: Driver, message: str) -> DriverTokenResponse:
    access_token = create_access_token(
        data={"sub": driver.email, "driver_id": driver.id, "role": "driver"}
    )
    return DriverTokenResponse(
        message=message,
        access_token=access_token,
        driver=_driver_response(driver),
    )


@router.post("/register", response_model=DriverTokenResponse)
def register_driver(driver_in: DriverCreate, db: Session = Depends(get_db)):
    existing = db.query(Driver).filter(Driver.email == driver_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_driver = Driver(
        name=driver_in.name,
        email=driver_in.email,
        phone=driver_in.phone,
        password=hash_password(driver_in.password),
        vehicle_type=driver_in.vehicle_type,
        vehicle_number=driver_in.vehicle_number,
        license_number=driver_in.license_number,
        photo_url=driver_in.photo_url,
    )
    db.add(new_driver)
    db.commit()
    db.refresh(new_driver)

    return _token_response(new_driver, "Driver registered successfully")


@router.post("/login", response_model=DriverTokenResponse)
def login_driver(credentials: DriverLogin, db: Session = Depends(get_db)):
    driver = db.query(Driver).filter(Driver.email == credentials.email).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
    if not verify_password(credentials.password, driver.password):
        raise HTTPException(status_code=401, detail="Invalid password")
    return _token_response(driver, "Login successful")


@router.get("/me", response_model=DriverResponse)
def get_me(current_driver: Driver = Depends(get_current_driver)):
    return _driver_response(current_driver)


@router.patch("/availability", response_model=DriverResponse)
def update_availability(
    update: DriverAvailabilityUpdate,
    db: Session = Depends(get_db),
    current_driver: Driver = Depends(get_current_driver),
):
    current_driver.is_online = update.is_online
    db.commit()
    db.refresh(current_driver)
    return _driver_response(current_driver)


@router.patch("/location", response_model=DriverResponse)
def update_location(
    update: DriverLocationUpdate,
    db: Session = Depends(get_db),
    current_driver: Driver = Depends(get_current_driver),
):
    current_driver.current_lat = update.lat
    current_driver.current_lng = update.lng
    db.commit()
    db.refresh(current_driver)
    return _driver_response(current_driver)


@router.get("/rides", response_model=list[RideResponse])
def get_assigned_rides(
    db: Session = Depends(get_db),
    current_driver: Driver = Depends(get_current_driver),
):
    rides = (
        db.query(Ride)
        .filter(Ride.driver_id == current_driver.id)
        .filter(Ride.status.in_(["assigned", "ongoing"]))
        .all()
    )

    # We need to build the RideResponse carefully
    results = []
    for ride in rides:
        driver_info = DriverInfo.model_validate(current_driver)
        results.append(RideResponse(
            id=ride.id,
            pickup=ride.pickup,
            drop=ride.drop,
            distance_km=ride.distance_km,
            fare=ride.fare,
            ride_type=ride.ride_type,
            status=ride.status,
            otp=ride.otp,
            eta_minutes=5, # Static for now
            driver=driver_info
        ))
    return results


@router.post("/rides/{ride_id}/accept", response_model=RideResponse)
def accept_ride(
    ride_id: int,
    db: Session = Depends(get_db),
    current_driver: Driver = Depends(get_current_driver),
):
    ride = db.query(Ride).filter(Ride.id == ride_id, Ride.driver_id == current_driver.id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found or not assigned to you")

    if ride.status != "assigned":
        raise HTTPException(status_code=400, detail=f"Ride status is {ride.status}, cannot accept")

    ride.status = "ongoing"
    current_driver.is_available = False
    db.commit()
    db.refresh(ride)

    driver_info = DriverInfo.model_validate(current_driver)
    return RideResponse(
        id=ride.id,
        pickup=ride.pickup,
        drop=ride.drop,
        distance_km=ride.distance_km,
        fare=ride.fare,
        ride_type=ride.ride_type,
        status=ride.status,
        otp=ride.otp,
        eta_minutes=5,
        driver=driver_info
    )


@router.post("/rides/{ride_id}/reject", response_model=dict)
def reject_ride(
    ride_id: int,
    db: Session = Depends(get_db),
    current_driver: Driver = Depends(get_current_driver),
):
    ride = db.query(Ride).filter(Ride.id == ride_id, Ride.driver_id == current_driver.id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found or not assigned to you")

    if ride.status != "assigned":
        raise HTTPException(status_code=400, detail=f"Ride status is {ride.status}, cannot reject")

    ride.driver_id = None
    ride.status = "pending" # Or similar status to re-assign
    current_driver.is_available = True
    db.commit()

    return {"message": "Ride rejected successfully"}


@router.post("/rides/{ride_id}/complete", response_model=RideResponse)
def complete_ride(
    ride_id: int,
    db: Session = Depends(get_db),
    current_driver: Driver = Depends(get_current_driver),
):
    ride = db.query(Ride).filter(Ride.id == ride_id, Ride.driver_id == current_driver.id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found or not assigned to you")

    if ride.status != "ongoing":
        raise HTTPException(status_code=400, detail=f"Ride status is {ride.status}, cannot complete")

    ride.status = "completed"
    current_driver.is_available = True
    db.commit()
    db.refresh(ride)

    driver_info = DriverInfo.model_validate(current_driver)
    return RideResponse(
        id=ride.id,
        pickup=ride.pickup,
        drop=ride.drop,
        distance_km=ride.distance_km,
        fare=ride.fare,
        ride_type=ride.ride_type,
        status=ride.status,
        otp=ride.otp,
        eta_minutes=5,
        driver=driver_info
    )
