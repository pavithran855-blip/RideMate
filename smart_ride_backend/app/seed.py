from sqlalchemy.orm import Session

from app.models.driver import Driver

DRIVER_SEED = [
    {"name": "Arun Kumar", "phone": "9876543210", "vehicle_number": "TN 09 AB 1234", "vehicle_type": "Bike", "rating": 4.8, "total_rides": 520},
    {"name": "Ravi Selvam", "phone": "9876543211", "vehicle_number": "TN 10 CD 5678", "vehicle_type": "Bike", "rating": 4.6, "total_rides": 310},
    {"name": "Murugan P", "phone": "9876543212", "vehicle_number": "TN 07 EF 9012", "vehicle_type": "Auto", "rating": 4.7, "total_rides": 890},
    {"name": "Karthik R", "phone": "9876543213", "vehicle_number": "TN 12 GH 3456", "vehicle_type": "Auto", "rating": 4.5, "total_rides": 445},
    {"name": "Suresh Babu", "phone": "9876543214", "vehicle_number": "TN 01 IJ 7890", "vehicle_type": "Cab", "rating": 4.9, "total_rides": 1200},
    {"name": "Prakash N", "phone": "9876543215", "vehicle_number": "TN 14 KL 2345", "vehicle_type": "Cab", "rating": 4.8, "total_rides": 760},
    {"name": "Dr. Raman EMS", "phone": "9876543216", "vehicle_number": "TN 22 MN 6789", "vehicle_type": "Ambulance", "rating": 5.0, "total_rides": 150},
    {"name": "City Care Ambulance", "phone": "9876543217", "vehicle_number": "TN 22 OP 1011", "vehicle_type": "Ambulance", "rating": 4.9, "total_rides": 95},
]


def seed_drivers(db: Session) -> None:
    if db.query(Driver).count() > 0:
        return
    for data in DRIVER_SEED:
        db.add(Driver(**data))
    db.commit()
