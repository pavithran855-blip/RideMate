from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


class Ride(Base):
    __tablename__ = "rides"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    driver_id = Column(Integer, ForeignKey("drivers.id"), nullable=True)

    pickup = Column(String(100), nullable=False)
    drop = Column(String(100), nullable=False)
    distance_km = Column(Float, nullable=False)
    fare = Column(Float, nullable=False)
    ride_type = Column(String(20), nullable=False)
    status = Column(String(20), default="assigned", index=True)
    otp = Column(String(4), nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="rides")
    driver = relationship("Driver")
