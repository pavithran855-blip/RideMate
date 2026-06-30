import random

from sqlalchemy.orm import Session

from app.models.driver import Driver


def assign_driver(db: Session, ride_type: str) -> Driver | None:
    drivers = (
        db.query(Driver)
        .filter(
            Driver.vehicle_type == ride_type,
            Driver.is_available.is_(True),
            Driver.is_online.is_(True),
        )
        .all()
    )
    if not drivers:
        return None
    return random.choice(drivers)


def release_driver(db: Session, driver_id: int) -> None:
    driver = db.query(Driver).filter(Driver.id == driver_id).first()
    if driver:
        driver.is_available = True


def generate_otp() -> str:
    return str(random.randint(1000, 9999))
