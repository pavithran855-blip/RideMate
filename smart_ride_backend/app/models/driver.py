from sqlalchemy import Boolean, Column, Float, Integer, String

from app.database import Base


class Driver(Base):
    __tablename__ = "drivers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(20), nullable=False)
    password = Column(String(255), nullable=False)
    vehicle_number = Column(String(20), nullable=False)
    vehicle_type = Column(String(20), nullable=False, index=True)
    license_number = Column(String(50), nullable=False)
    photo_url = Column(String(255), nullable=True)
    rating = Column(Float, default=4.5)
    total_rides = Column(Integer, default=0)
    is_available = Column(Boolean, default=True)
    is_online = Column(Boolean, default=False)
    current_lat = Column(Float, nullable=True)
    current_lng = Column(Float, nullable=True)
