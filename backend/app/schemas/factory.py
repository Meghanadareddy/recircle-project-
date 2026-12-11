import re
from datetime import datetime
from decimal import Decimal
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class FactoryRegistration(BaseModel):
    name: str = Field(..., min_length=2, max_length=200, examples=["Green Waste Processing Co."])
    description: str | None = Field(None, examples=["Recycling paper, plastics, and aluminum."])
    address: str = Field(..., min_length=5, examples=["123 Industrial Area, Sector 4, Bangalore"])
    city: str = Field(..., min_length=2, max_length=100, examples=["Bangalore"])
    state: str = Field(..., min_length=2, max_length=100, examples=["Karnataka"])
    pincode: str = Field(..., min_length=6, max_length=10, examples=["560001"])
    contact_email: EmailStr = Field(..., examples=["contact@greenwaste.com"])
    contact_phone: str = Field(..., examples=["+919876543210"])
    operating_hours: dict[str, str] = Field(
        ..., 
        description="Weekly operating schedule, e.g. {'mon': '09:00-18:00', 'tue': '09:00-18:00'}",
        examples=[{"mon": "09:00-18:00", "tue": "09:00-18:00", "wed": "09:00-18:00"}]
    )
    accepted_categories: list[int] = Field(
        ..., 
        min_length=1, 
        description="List of Category ID integers accepted by the factory",
        examples=[[1, 2, 3]]
    )

    @field_validator("contact_phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        if not re.match(r"^\+?[1-9]\d{1,14}$", v):
            raise ValueError("Phone number must follow E.164 format.")
        return v

    @field_validator("operating_hours")
    @classmethod
    def validate_hours(cls, v: dict[str, str]) -> dict[str, str]:
        valid_days = {"mon", "tue", "wed", "thu", "fri", "sat", "sun"}
        for day, hours in v.items():
            if day.lower() not in valid_days:
                raise ValueError(f"Invalid day: {day}. Must be one of {valid_days}")
            if not re.match(r"^\d{2}:\d{2}-\d{2}:\d{2}$", hours):
                raise ValueError(f"Invalid hours format: '{hours}' for {day}. Must be HH:MM-HH:MM")
        return v

class FactoryUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=200)
    description: str | None = Field(None)
    address: str | None = Field(None)
    city: str | None = Field(None)
    state: str | None = Field(None)
    pincode: str | None = Field(None)
    contact_email: EmailStr | None = Field(None)
    contact_phone: str | None = Field(None)
    operating_hours: dict[str, str] | None = Field(None)
    accepted_categories: list[int] | None = Field(None)
    latitude: float | Decimal | None = Field(None)
    longitude: float | Decimal | None = Field(None)

    @field_validator("contact_phone")
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        if v is not None:
            if not re.match(r"^\+?[1-9]\d{1,14}$", v):
                raise ValueError("Phone number must follow E.164 format.")
        return v

    @field_validator("operating_hours")
    @classmethod
    def validate_hours(cls, v: dict[str, str] | None) -> dict[str, str] | None:
        if v is not None:
            return FactoryRegistration.validate_hours(v)
        return v

class WasteCategorySummary(BaseModel):
    id: int
    name: str
    slug: str
    icon_url: str

    model_config = ConfigDict(from_attributes=True)

class FactoryDetailsResponseData(BaseModel):
    id: int
    user_id: int
    name: str
    description: str | None = None
    logo_url: str | None = None
    address: str
    latitude: Decimal
    longitude: Decimal
    city: str
    state: str
    pincode: str
    contact_email: str
    contact_phone: str
    operating_hours: dict[str, Any]
    rating: Decimal
    total_reviews: int
    is_verified: bool
    is_active: bool
    accepted_categories: list[WasteCategorySummary]

    model_config = ConfigDict(from_attributes=True)

class FactoryDetailsResponse(BaseModel):
    success: bool = True
    message: str = "Factory details retrieved successfully."
    data: FactoryDetailsResponseData

class FactorySummary(BaseModel):
    id: int
    name: str
    logo_url: str | None = None
    address: str | None = None
    latitude: Decimal | float | None = None
    longitude: Decimal | float | None = None
    city: str
    state: str
    contact_phone: str | None = None
    contact_email: str | None = None
    phone: str | None = None
    email: str | None = None
    rating: Decimal
    total_reviews: int
    is_verified: bool
    distance_km: float | None = None
    accepted_categories: list[WasteCategorySummary] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)

class FactorySearchResponseData(BaseModel):
    factories: list[FactorySummary]
    total: int
    limit: int
    offset: int

class FactorySearchResponse(BaseModel):
    success: bool = True
    message: str = "Factories search completed."
    data: FactorySearchResponseData


class FactoryReviewSubmit(BaseModel):
    pickup_request_id: int = Field(..., description="The completed pickup request ID being reviewed")
    rating: int = Field(..., ge=1, le=5, description="Rating from 1 to 5 stars")
    comment: str | None = Field(None, max_length=1000)

    @field_validator("comment", mode="before")
    @classmethod
    def validate_comment(cls, v: Any) -> str | None:
        if isinstance(v, str):
            v_stripped = v.strip()
            if not v_stripped:
                return None
            if len(v_stripped) < 2:
                raise ValueError("Comment must be at least 2 characters if provided.")
            return v_stripped
        return v


class FactoryReviewResponseData(BaseModel):
    id: int
    factory_id: int
    user_id: int
    user_name: str | None = None
    user_avatar: str | None = None
    pickup_request_id: int
    rating: int
    comment: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class StatusUpdatePayload(BaseModel):
    is_active: bool


class CategoriesUpdatePayload(BaseModel):
    category_ids: list[int]


# ==========================================
# Driver Schemas
# ==========================================
class DriverCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120, examples=["Ramesh Kumar"])
    phone: str = Field(..., examples=["+919876543210"])
    vehicle_number: str = Field(..., min_length=4, max_length=20, examples=["KA-01-ME-1234"])
    vehicle_type: str | None = Field(None, max_length=50, examples=["1.5T Truck"])

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        if not re.match(r"^\+?[1-9]\d{1,14}$", v):
            raise ValueError("Phone number must follow E.164 format.")
        return v


class DriverUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=120)
    phone: str | None = Field(None)
    vehicle_number: str | None = Field(None, min_length=4, max_length=20)
    vehicle_type: str | None = Field(None, max_length=50)
    is_available: bool | None = Field(None)
    is_active: bool | None = Field(None)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        if v is not None:
            if not re.match(r"^\+?[1-9]\d{1,14}$", v):
                raise ValueError("Phone number must follow E.164 format.")
        return v


class DriverResponseData(BaseModel):
    id: int
    factory_id: int
    name: str
    phone: str
    vehicle_number: str
    vehicle_type: str | None = None
    is_available: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
