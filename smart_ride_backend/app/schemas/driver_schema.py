from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field

class DriverCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=15)
    password: str = Field(min_length=6, max_length=128)
    vehicle_type: Literal["Bike", "Auto", "Cab"]
    vehicle_number: str = Field(min_length=4, max_length=20)
    license_number: str = Field(min_length=5, max_length=50)
    photo_url: Optional[str] = None

class DriverLogin(BaseModel):
    email: EmailStr
    password: str

class DriverResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str
    vehicle_type: str
    vehicle_number: str
    license_number: str
    photo_url: Optional[str] = None
    rating: float
    total_rides: int
    is_available: bool
    is_online: bool
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None

    class Config:
        from_attributes = True

class DriverTokenResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"
    driver: DriverResponse

class DriverLocationUpdate(BaseModel):
    lat: float
    lng: float

class DriverAvailabilityUpdate(BaseModel):
    is_online: bool
