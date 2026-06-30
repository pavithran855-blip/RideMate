from sqlalchemy.orm import Session
from app.models.driver import Driver
from app.auth.security import hash_password

DRIVER_SEED = [
    {
        "name": "Arun Kumar",
        "email": "arun@example.com",
        "phone": "9876543210",
        "password": hash_password("password123"),
        "vehicle_number": "TN 09 AB 1234",
        "vehicle_type": "Bike",
        "license_number": "DL-ARUN123",
        "rating": 4.8,
        "total_rides": 520,
        "is_available": True,
        "is_online": True
    },
    {
        "name": "Ravi Selvam",
        "email": "ravi@example.com",
        "phone": "9876543211",
        "password": hash_password("password123"),
        "vehicle_number": "TN 10 CD 5678",
        "vehicle_type": "Bike",
        "license_number": "DL-RAVI456",
        "rating": 4.6,
        "total_rides": 310,
        "is_available": True,
        "is_online": True
    },
    {
        "name": "Murugan P",
        "email": "murugan@example.com",
        "phone": "9876543212",
        "password": hash_password("password123"),
        "vehicle_number": "TN 07 EF 9012",
        "vehicle_type": "Auto",
        "license_number": "DL-MURU789",
        "rating": 4.7,
        "total_rides": 890,
        "is_available": True,
        "is_online": True
    },
    {
        "name": "Suresh Babu",
        "email": "suresh@example.com",
        "phone": "9876543214",
        "password": hash_password("password123"),
        "vehicle_number": "TN 01 IJ 7890",
        "vehicle_type": "Cab",
        "license_number": "DL-SURESH012",
        "rating": 4.9,
        "total_rides": 1200,
        "is_available": True,
        "is_online": True
    },
]


def seed_drivers(db: Session) -> None:
    if db.query(Driver).count() > 0:
        return
    for data in DRIVER_SEED:
        db.add(Driver(**data))
    db.commit()
