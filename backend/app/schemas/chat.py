from datetime import datetime

from pydantic import BaseModel, Field


class ChatMessageSend(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000, examples=["Hello, when will you arrive?"])

class ChatMessageResponseData(BaseModel):
    id: int
    pickup_request_id: int
    sender_id: int
    receiver_id: int
    message: str
    is_read: bool
    created_at: datetime

    model_config = {
        "from_attributes": True
    }
