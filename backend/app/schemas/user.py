import re
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserProfileResponseData(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str | None = None
    address: str | None = None
    latitude: float | Decimal | None = None
    longitude: float | Decimal | None = None
    role: str
    factory_name: str | None = None
    city: str | None = None
    state: str | None = None
    pincode: str | None = None
    factory_id: int | None = None
    avatar_url: str | None = None
    is_verified: bool
    is_active: bool
    reward_points: int
    wallet_balance: float | Decimal = 0.0

    model_config = ConfigDict(from_attributes=True, extra="allow")

class UserProfileResponse(BaseModel):
    success: bool = True
    message: str = "Profile retrieved successfully."
    data: UserProfileResponseData

class UserProfileUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=120)
    phone: str | None = Field(None)
    address: str | None = Field(None)
    latitude: float | None = Field(None)
    longitude: float | None = Field(None)
    factory_name: str | None = Field(None)
    city: str | None = Field(None)
    state: str | None = Field(None)
    pincode: str | None = Field(None)

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str | None) -> str | None:
        if v is not None and v.strip() != "":
            cleaned = v.replace(" ", "").replace("-", "")
            if not re.match(r"^\+?[1-9]\d{1,14}$", cleaned):
                raise ValueError("Phone number must follow E.164 format (e.g. +1234567890).")
            return cleaned
        return None

class AvatarUploadResponseData(BaseModel):
    avatar_url: str

class AvatarUploadResponse(BaseModel):
    success: bool = True
    message: str = "Avatar uploaded successfully."
    data: AvatarUploadResponseData

class PasswordChangeRequest(BaseModel):
    old_password: str
    new_password: str = Field(..., min_length=8, max_length=100)

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        # Enforce password strength
        if not re.search(r"[A-Z]", v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not re.search(r"[a-z]", v):
            raise ValueError("Password must contain at least one lowercase letter.")
        if not re.search(r"\d", v):
            raise ValueError("Password must contain at least one number.")
        if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", v):
            raise ValueError("Password must contain at least one special character.")
        return v

class WalletSummaryResponseData(BaseModel):
    wallet_balance: Decimal
    currency: str = "INR"

class WalletSummaryResponse(BaseModel):
    success: bool = True
    message: str = "Wallet balance summary retrieved."
    data: WalletSummaryResponseData

class RewardSummaryResponseData(BaseModel):
    reward_points: int

class RewardSummaryResponse(BaseModel):
    success: bool = True
    message: str = "Reward points summary retrieved."
    data: RewardSummaryResponseData


class PublicUserProfileResponseData(BaseModel):
    id: int
    name: str
    avatar_url: str | None = None
    role: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class NotificationPreferencesUpdate(BaseModel):
    push_notifications: bool | None = None
    email_notifications: bool | None = None
    marketing_notifications: bool | None = None
    language: str | None = None
    theme: str | None = None
    privacy_settings: dict | None = None

