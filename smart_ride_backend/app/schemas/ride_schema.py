from typing import Literal

from pydantic import BaseModel, Field


class FareEstimateRequest(BaseModel):
    pickup: str = Field(min_length=2, max_length=100)
    drop: str = Field(min_length=2, max_length=100)


class RideOption(BaseModel):
    ride_type: str
    fare: float
    eta_minutes: int
    rate_per_km: int


class FareEstimateResponse(BaseModel):
    pickup: str
    drop: str
    distance_km: float
    options: list[RideOption]


class RideBookRequest(BaseModel):
    pickup: str = Field(min_length=2, max_length=100)
    drop: str = Field(min_length=2, max_length=100)
    ride_type: Literal["Bike", "Auto", "Cab", "Ambulance"]


class DriverInfo(BaseModel):
    id: int
    name: str
    phone: str
    vehicle_number: str
    vehicle_type: str
    rating: float
    total_rides: int

    class Config:
        from_attributes = True


class RideResponse(BaseModel):
    id: int
    pickup: str
    drop: str
    distance_km: float
    fare: float
    ride_type: str
    status: str
    otp: str
    eta_minutes: int
    driver: DriverInfo | None = None

    class Config:
        from_attributes = True


class RideListItem(BaseModel):
    id: int
    pickup: str
    drop: str
    fare: float
    ride_type: str
    status: str
    created_at: str

    class Config:
        from_attributes = True
