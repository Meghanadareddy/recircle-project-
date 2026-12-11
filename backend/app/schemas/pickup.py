import re
from typing import Any
from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator

from app.schemas.user import UserProfileResponseData


class PickupRequestCreate(BaseModel):
    waste_listing_id: int = Field(..., examples=[10])
    factory_id: int | None = Field(None, examples=[1])
    message: str | None = Field(None, examples=["We can collect this tomorrow morning."])
    offered_price: Decimal = Field(..., gt=0, decimal_places=2, examples=[150.00])

class PickupSchedulePayload(BaseModel):
    scheduled_date: date = Field(..., examples=["2026-08-05"])
    scheduled_time_slot: str = Field(..., pattern=r"^\d{2}:\d{2}-\d{2}:\d{2}$", examples=["09:00-12:00"])

    @field_validator("scheduled_date")
    @classmethod
    def validate_date(cls, v: date) -> date:
        if v < date.today():
            raise ValueError("Scheduled pickup date cannot be in the past.")
        return v

class DriverAssignPayload(BaseModel):
    driver_name: str = Field(..., min_length=2, max_length=120, examples=["Ramesh Kumar"])
    driver_phone: str = Field(..., examples=["+919876543210"])
    vehicle_number: str = Field(..., min_length=4, max_length=20, examples=["KA-01-ME-1234"])

    @field_validator("driver_phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        if not re.match(r"^\+?[1-9]\d{1,14}$", v):
            raise ValueError("Driver phone number must follow E.164 format.")
        return v

class GPSUpdatePayload(BaseModel):
    truck_lat: Decimal = Field(..., ge=-90, le=90, examples=[12.9716000])
    truck_lng: Decimal = Field(..., ge=-180, le=180, examples=[77.5946000])

    @field_validator("truck_lat", "truck_lng", mode="before")
    @classmethod
    def round_coordinates(cls, v: Any) -> Decimal:
        if v is not None:
            try:
                dec = Decimal(str(v))
                return round(dec, 7)
            except Exception:
                raise ValueError("Invalid coordinate value.")
        return v

class PickupCompletionPayload(BaseModel):
    actual_weight_kg: Decimal = Field(..., gt=0, decimal_places=2, examples=[14.50])

class RejectPickupPayload(BaseModel):
    rejection_reason: str = Field(..., min_length=5, examples=["Factory schedule full."])

class ProcessingStatusCreate(BaseModel):
    stage: str = Field(..., min_length=2, examples=["sorting"])
    note: str | None = Field(None, examples=["Waste sorting initiated."])


class ProcessingStageCreatePayload(BaseModel):
    pickup_request_id: int = Field(..., description="Pickup request ID")
    stage: str = Field(..., min_length=2, examples=["sorting"])
    note: str | None = Field(None, examples=["Waste sorting initiated."])


class ProcessingStatusResponseData(BaseModel):
    id: int
    pickup_request_id: int
    stage: str
    note: str | None = None
    created_at: datetime
    operator: Any | None = None

    @field_validator("operator", mode="before")
    @classmethod
    def validate_operator(cls, v: Any) -> Any:
        try:
            if v is None:
                return None
            return v
        except Exception:
            return None

    model_config = {
        "from_attributes": True
    }

class PickupRequestDetailsData(BaseModel):
    id: int
    waste_listing_id: int
    factory_id: int
    user_id: int
    status: str = "pending"
    message: str | None = None
    offered_price: Decimal | None = None
    scheduled_date: date | None = None
    scheduled_time_slot: str | None = None
    rejection_reason: str | None = None
    driver_name: str | None = None
    driver_phone: str | None = None
    vehicle_number: str | None = None
    truck_lat: Decimal | None = None
    truck_lng: Decimal | None = None
    actual_weight_kg: Decimal | None = None
    completed_at: datetime | None = None
    is_reviewed: bool = False
    created_at: datetime
    updated_at: datetime
    listing: Any | None = None
    waste_listing: Any | None = None
    user: UserProfileResponseData | None = None
    factory: Any | None = None
    processing_history: list[ProcessingStatusResponseData] = Field(default_factory=list)

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: Any) -> str:
        if not v or not isinstance(v, str) or not str(v).strip():
            return "pending"
        return str(v).strip().lower()

    model_config = {
        "from_attributes": True
    }

class PickupRequestDetailsResponse(BaseModel):
    success: bool = True
    message: str = "Pickup request details retrieved."
    data: PickupRequestDetailsData

class PickupSummary(BaseModel):
    id: int
    waste_listing_id: int
    factory_name: str = "Recycling Facility"
    status: str = "pending"
    offered_price: Decimal | None = None
    scheduled_date: date | None = None
    driver_name: str | None = None
    created_at: datetime

    @field_validator("status", mode="before")
    @classmethod
    def normalize_status(cls, v: Any) -> str:
        if not v or not isinstance(v, str) or not str(v).strip():
            return "pending"
        return str(v).strip().lower()

    model_config = {
        "from_attributes": True
    }
