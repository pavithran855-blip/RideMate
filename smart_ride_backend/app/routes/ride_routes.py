from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.data.places import ETA_MINUTES, PLACE_COORDS
from app.database import get_db
from app.models.ride import Ride
from app.models.user import User
from app.schemas.ride_schema import (
    FareEstimateRequest,
    FareEstimateResponse,
    RideBookRequest,
    RideListItem,
    RideResponse,
    RideOption,
    DriverInfo,
)
from app.services.driver_service import assign_driver, generate_otp, release_driver
from app.services.fare_service import get_fare_options, search_places, calculate_distance, calculate_fare

router = APIRouter(tags=["rides"])


def _build_ride_response(ride: Ride) -> RideResponse:
    driver_info = None
    if ride.driver:
        driver_info = DriverInfo.model_validate(ride.driver)

    return RideResponse(
        id=ride.id,
        pickup=ride.pickup,
        drop=ride.drop,
        distance_km=ride.distance_km,
        fare=ride.fare,
        ride_type=ride.ride_type,
        status=ride.status,
        otp=ride.otp,
        eta_minutes=ETA_MINUTES.get(ride.ride_type, 5),
        driver=driver_info,
    )


@router.get("/places")
def list_places(
    q: str = Query("", max_length=100),
    current_user: User = Depends(get_current_user),
):
    names = search_places(q)
    return {
        "places": [
            {
                "name": name,
                "lat": PLACE_COORDS[name]["lat"],
                "lng": PLACE_COORDS[name]["lng"],
            }
            for name in names
            if name in PLACE_COORDS
        ]
    }


@router.post("/rides/estimate", response_model=FareEstimateResponse)
def estimate_fare(
    body: FareEstimateRequest,
    current_user: User = Depends(get_current_user),
):
    result = get_fare_options(body.pickup, body.drop)
    return FareEstimateResponse(
        pickup=result["pickup"],
        drop=result["drop"],
        distance_km=result["distance_km"],
        options=[RideOption(**opt) for opt in result["options"]],
    )


@router.post("/rides/book", response_model=RideResponse)
def book_ride(
    body: RideBookRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    distance_km = calculate_distance(body.pickup, body.drop)
    fare = calculate_fare(body.ride_type, distance_km)

    driver = assign_driver(db, body.ride_type)
    if driver is None:
        raise HTTPException(
            status_code=503,
            detail=f"No {body.ride_type} drivers available right now. Please try again.",
        )

    ride = Ride(
        user_id=current_user.id,
        driver_id=driver.id,
        pickup=body.pickup,
        drop=body.drop,
        distance_km=distance_km,
        fare=fare,
        ride_type=body.ride_type,
        status="assigned",
        otp=generate_otp(),
    )

    driver.is_available = False
    driver.total_rides += 1

    db.add(ride)
    db.commit()
    db.refresh(ride)

    return _build_ride_response(ride)


@router.get("/rides", response_model=list[RideListItem])
def ride_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rides = (
        db.query(Ride)
        .filter(Ride.user_id == current_user.id)
        .order_by(Ride.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        RideListItem(
            id=r.id,
            pickup=r.pickup,
            drop=r.drop,
            fare=r.fare,
            ride_type=r.ride_type,
            status=r.status,
            created_at=r.created_at.isoformat() if r.created_at else "",
        )
        for r in rides
    ]


@router.get("/rides/{ride_id}", response_model=RideResponse)
def get_ride(
    ride_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ride = (
        db.query(Ride)
        .filter(Ride.id == ride_id, Ride.user_id == current_user.id)
        .first()
    )
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    return _build_ride_response(ride)


@router.post("/rides/{ride_id}/cancel", response_model=RideResponse)
def cancel_ride(
    ride_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ride = (
        db.query(Ride)
        .filter(Ride.id == ride_id, Ride.user_id == current_user.id)
        .first()
    )
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")

    if ride.status in ("completed", "cancelled"):
        raise HTTPException(
            status_code=400,
            detail=f"Cannot cancel a ride with status '{ride.status}'",
        )

    if ride.driver_id:
        release_driver(db, ride.driver_id)

    ride.status = "cancelled"
    db.commit()
    db.refresh(ride)

    return _build_ride_response(ride)
