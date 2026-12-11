from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, Field, field_validator

from app.schemas.user import UserProfileResponseData


class WasteCategoryResponseData(BaseModel):
    id: int
    name: str
    slug: str
    icon_url: str
    description: str | None = None
    reward_rate: Decimal
    display_order: int
    is_visible: bool = True
    is_active: bool

    model_config = {
        "from_attributes": True
    }

class WasteCategoryResponse(BaseModel):
    success: bool = True
    message: str = "Category retrieved."
    data: WasteCategoryResponseData

class WasteListingCreate(BaseModel):
    category_id: int = Field(..., examples=[1])
    title: str = Field(..., min_length=3, max_length=200, examples=["Old Newspaper bundle"])
    description: str = Field(..., min_length=5, examples=["Clean and dry newspaper sheets stacked, around 15kgs."])
    quantity_kg: Decimal = Field(..., gt=0, decimal_places=2, examples=[15.00])
    quantity_unit: str = Field("kg", examples=["kg"])
    pickup_address: str = Field(..., min_length=3, examples=["123 Road, Bangalore"])
    pickup_city: str = Field(..., min_length=2, max_length=100, examples=["Bangalore"])
    pickup_state: str | None = Field(None, examples=["Karnataka"])
    pickup_pincode: str | None = Field(None, examples=["560001"])
    pickup_latitude: Decimal | float | None = Field(None, examples=[19.0760])
    pickup_longitude: Decimal | float | None = Field(None, examples=[72.8777])
    preferred_pickup_date: date | None = Field(None, examples=["2026-08-05"])
    preferred_time_slot: str | None = Field(None, examples=["09:00-12:00"])
    notes: str | None = Field(None, examples=["Call before arriving."])

    @field_validator("quantity_unit", mode="before")
    @classmethod
    def validate_unit(cls, v: str | None) -> str:
        if not v:
            return "kg"
        unit_lower = str(v).lower()
        if unit_lower in ["kg", "kilograms", "kilogram"]:
            return "kg"
        if unit_lower in ["lbs", "pounds", "pound"]:
            return "lbs"
        if unit_lower in ["tons", "ton", "metric tons"]:
            return "tons"
        if unit_lower in ["pieces", "units", "items"]:
            return "pieces"
        if unit_lower in ["litres", "liters", "ltr"]:
            return "litres"
        return "kg"

    @field_validator("preferred_pickup_date")
    @classmethod
    def validate_date(cls, v: date | None) -> date | None:
        if v is not None:
            if v < date.today():
                raise ValueError("Pickup date cannot be in the past.")
        return v

class WasteListingUpdate(BaseModel):
    category_id: int | None = Field(None)
    title: str | None = Field(None, min_length=3, max_length=200)
    description: str | None = Field(None, min_length=5)
    quantity_kg: Decimal | None = Field(None, gt=0, decimal_places=2)
    quantity_unit: str | None = Field(None)
    pickup_address: str | None = Field(None)
    pickup_city: str | None = Field(None)
    pickup_state: str | None = Field(None)
    pickup_pincode: str | None = Field(None)
    pickup_latitude: Decimal | float | None = Field(None)
    pickup_longitude: Decimal | float | None = Field(None)
    preferred_pickup_date: date | None = Field(None)
    preferred_time_slot: str | None = Field(None)
    notes: str | None = Field(None)

    @field_validator("preferred_pickup_date")
    @classmethod
    def validate_date(cls, v: date | None) -> date | None:
        if v is not None:
            if v < date.today():
                raise ValueError("Pickup date cannot be in the past.")
        return v

class WasteListingDetailsResponseData(BaseModel):
    id: int
    user_id: int
    category_id: int
    title: str
    description: str
    quantity_kg: Decimal
    quantity_unit: str
    status: str
    pickup_address: str
    pickup_latitude: Decimal
    pickup_longitude: Decimal
    pickup_city: str
    preferred_pickup_date: date | None = None
    preferred_time_slot: str | None = None
    images: list[str]
    reward_points_earned: int
    notes: str | None = None
    version: int
    created_at: datetime
    updated_at: datetime
    owner: UserProfileResponseData
    category: WasteCategoryResponseData

    model_config = {
        "from_attributes": True
    }

class WasteListingDetailsResponse(BaseModel):
    success: bool = True
    message: str = "Waste listing details retrieved."
    data: WasteListingDetailsResponseData

class WasteListingSummary(BaseModel):
    id: int
    title: str
    description: str | None = None
    quantity_kg: Decimal
    quantity_unit: str
    status: str
    pickup_address: str | None = None
    pickup_city: str
    pickup_state: str | None = None
    pickup_pincode: str | None = None
    pickup_latitude: Decimal | float | None = None
    pickup_longitude: Decimal | float | None = None
    preferred_pickup_date: date | None = None
    preferred_time_slot: str | None = None
    notes: str | None = None
    images: list[str]
    created_at: datetime
    category_name: str
    distance_km: float | None = None

    model_config = {
        "from_attributes": True
    }


class CategoryCreateSchema(BaseModel):
    name: str = Field(..., min_length=2, max_length=80, examples=["Plastic Bottles"])
    slug: str = Field(..., min_length=2, max_length=80, pattern=r"^[a-z0-9-]+$", examples=["plastic-bottles"])
    icon_url: str = Field(..., max_length=512, examples=["http://cloudinary.com/plastic.png"])
    description: str | None = Field(None, examples=["Recyclable PET bottles and caps."])
    reward_rate: Decimal = Field(Decimal("0.00"), ge=0, examples=[5.50])
    display_order: int = Field(0, ge=0, examples=[1])
    is_visible: bool = Field(True, examples=[True])


class CategoryUpdateSchema(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=80)
    slug: str | None = Field(None, min_length=2, max_length=80, pattern=r"^[a-z0-9-]+$")
    icon_url: str | None = Field(None, max_length=512)
    description: str | None = Field(None)
    reward_rate: Decimal | None = Field(None, ge=0)
    display_order: int | None = Field(None, ge=0)
    is_visible: bool | None = Field(None)


class CategoryStatusUpdateSchema(BaseModel):
    is_active: bool = Field(..., examples=[True])


class ImageReorderRequest(BaseModel):
    images: list[str] = Field(..., description="Ordered list of image URLs")


class ListingStatusUpdate(BaseModel):
    status: str = Field(..., pattern=r"^(active|cancelled|draft)$", description="New status value")


