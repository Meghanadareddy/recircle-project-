import re
from decimal import Decimal
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, examples=["John Doe"])
    email: EmailStr = Field(..., examples=["john.doe@example.com"])
    phone: Optional[str] = Field(None, examples=["+1234567890"])
    password: str = Field(..., min_length=6, max_length=100, examples=["P@ssword123"])
    role: Optional[str] = Field("user", examples=["user"])
    account_type: Optional[str] = Field(None, examples=["user"])
    factory_name: Optional[str] = Field(None, examples=["GreenTech Recycling Center"])
    address: Optional[str] = Field(None, examples=["123 Industrial Park Phase 2"])
    city: Optional[str] = Field(None, examples=["Mumbai"])
    state: Optional[str] = Field(None, examples=["Maharashtra"])
    pincode: Optional[str] = Field(None, examples=["400001"])
    latitude: Optional[Decimal] = Field(None)
    longitude: Optional[Decimal] = Field(None)
    categories: Optional[list[Any]] = Field(None)

    @model_validator(mode="before")
    @classmethod
    def normalize_role(cls, data: Any) -> Any:
        if isinstance(data, dict):
            r = data.get("account_type") or data.get("role") or "user"
            if str(r).lower() in ["user", "individual", "individual user"]:
                data["role"] = "user"
            elif str(r).lower() in ["factory", "factory partner"]:
                data["role"] = "factory"
        return data

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        stripped = v.strip()
        if not stripped:
            return None
        if not re.match(r"^\+?[1-9]\d{1,14}$", stripped):
            raise ValueError("Phone number must follow E.164 format (e.g. +1234567890).")
        return stripped

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters.")
        return v


class LoginRequest(BaseModel):
    email: EmailStr = Field(..., examples=["john.doe@example.com"])
    password: str = Field(..., examples=["P@ssword123"])


class VerifyOTPRequest(BaseModel):
    email: EmailStr = Field(..., examples=["john.doe@example.com"])
    otp_code: Optional[str] = Field(None, examples=["123456"])
    otp: Optional[str] = Field(None, examples=["123456"])
    purpose: Optional[str] = Field("register", examples=["register"])

    @model_validator(mode="before")
    @classmethod
    def check_otp(cls, data: Any) -> Any:
        if isinstance(data, dict):
            code = data.get("otp_code") or data.get("otp") or ""
            data["otp_code"] = code
            data["otp"] = code
            if not data.get("purpose"):
                data["purpose"] = "register"
        return data



class ResendOTPRequest(BaseModel):
    email: EmailStr = Field(..., examples=["john.doe@example.com"])
    purpose: Optional[str] = Field("register", examples=["register"])


class ForgotPasswordRequest(BaseModel):
    email: EmailStr = Field(..., examples=["john.doe@example.com"])


class VerifyResetOTPRequest(BaseModel):
    email: EmailStr = Field(..., examples=["john.doe@example.com"])
    otp_code: Optional[str] = Field(None, examples=["123456"])
    otp: Optional[str] = Field(None, examples=["123456"])

    @model_validator(mode="before")
    @classmethod
    def check_otp(cls, data: Any) -> Any:
        if isinstance(data, dict):
            if "otp" in data and not data.get("otp_code"):
                data["otp_code"] = data["otp"]
            elif "otp_code" in data and not data.get("otp"):
                data["otp"] = data["otp_code"]
        return data


class ResetPasswordRequest(BaseModel):
    email: EmailStr = Field(..., examples=["john.doe@example.com"])
    otp_code: Optional[str] = Field(None, examples=["123456"])
    otp: Optional[str] = Field(None, examples=["123456"])
    new_password: str = Field(..., min_length=6, max_length=100, examples=["NewP@ssword123"])

    @model_validator(mode="before")
    @classmethod
    def check_otp(cls, data: Any) -> Any:
        if isinstance(data, dict):
            if "otp" in data and not data.get("otp_code"):
                data["otp_code"] = data["otp"]
            elif "otp_code" in data and not data.get("otp"):
                data["otp"] = data["otp_code"]
        return data

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        return RegisterRequest.validate_password(v)


class ChangePasswordRequest(BaseModel):
    current_password: Optional[str] = Field(None, examples=["P@ssword123"])
    old_password: Optional[str] = Field(None, examples=["P@ssword123"])
    new_password: str = Field(..., min_length=6, max_length=100, examples=["NewP@ssword123"])

    @model_validator(mode="before")
    @classmethod
    def check_passwords(cls, data: Any) -> Any:
        if isinstance(data, dict):
            if "old_password" in data and not data.get("current_password"):
                data["current_password"] = data["old_password"]
            elif "current_password" in data and not data.get("old_password"):
                data["old_password"] = data["current_password"]
        return data

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        return RegisterRequest.validate_password(v)


class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., examples=["eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."])


# Response Models
class UserResponseData(BaseModel):
    id: int
    name: str
    email: str
    role: str
    phone: Optional[str] = None
    address: Optional[str] = None
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    factory_name: Optional[str] = None
    is_active: bool = True
    email_verified: bool = False
    model_config = ConfigDict(from_attributes=True)


class TokenResponseData(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponseData


class AuthSuccessResponse(BaseModel):
    success: bool = True
    message: str
    data: TokenResponseData
