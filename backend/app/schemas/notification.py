from datetime import datetime

from pydantic import BaseModel, Field


class NotificationResponseData(BaseModel):
    id: int
    user_id: int
    title: str
    body: str
    type: str
    reference_id: int | None = None
    reference_type: str | None = None
    is_read: bool
    created_at: datetime

    model_config = {
        "from_attributes": True
    }

class MarkReadPayload(BaseModel):
    notification_ids: list[int] | None = Field(
        None, 
        description="Optional list of notification IDs. If omitted, marks all read."
    )


class DeviceRegisterPayload(BaseModel):
    device_id: str = Field(..., min_length=2, examples=["device-1234"])
    platform: str = Field(..., pattern=r"^(ios|android|web)$", examples=["android"])
    device_name: str = Field(..., min_length=2, examples=["Samsung Galaxy S21"])
    fcm_token: str = Field(..., min_length=10, examples=["fcm-token-string-here"])
    app_version: str = Field(..., examples=["1.0.0"])


class DeviceResponseData(BaseModel):
    device_id: str
    platform: str
    device_name: str
    fcm_token: str
    last_active: str
    app_version: str


class NotificationPreferencesUpdate(BaseModel):
    push_notifications: bool = Field(True)
    email_notifications: bool = Field(True)
    reward_alerts: bool = Field(True)
    pickup_updates: bool = Field(True)
    promotional_messages: bool = Field(False)
    system_announcements: bool = Field(True)

