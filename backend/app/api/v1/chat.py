from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.core.responses import paginated_response, success_response
from app.models.user import User
from app.schemas.chat import ChatMessageResponseData, ChatMessageSend
from app.services.chat_service import ChatService

router = APIRouter(prefix="/chat", tags=["Real-Time Chat & Communications Gateway"])

# ==========================================
# 1. Conversation APIs
# ==========================================
@router.get(
    "/{pickup_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve complete conversation history for a pickup"
)
async def get_messages(
    pickup_id: int,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = ChatService(db)
    messages, total = await service.get_conversation(pickup_id, current_user.id, limit, offset)
    
    data = [ChatMessageResponseData.model_validate(msg).model_dump() for msg in messages]
    return paginated_response(
        data=data,
        total=total,
        limit=limit,
        offset=offset,
        message="Conversation logs retrieved."
    )

@router.post(
    "/{pickup_id}",
    status_code=status.HTTP_201_CREATED,
    summary="Send a chat message (REST fallback)"
)
async def send_message(
    pickup_id: int,
    payload: ChatMessageSend,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = ChatService(db)
    msg = await service.send_chat_message(pickup_id, current_user.id, payload)
    data = ChatMessageResponseData.model_validate(msg)
    return success_response(
        data=data.model_dump(),
        message="Chat message sent successfully.",
        status_code=status.HTTP_201_CREATED
    )

@router.get(
    "/{pickup_id}/participants",
    status_code=status.HTTP_200_OK,
    summary="Retrieve conversation participants"
)
async def get_participants(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = ChatService(db)
    data = await service.get_participants(pickup_id, current_user.id)
    return success_response(data=data, message="Conversation participants loaded.")

# ==========================================
# 2. Message Management APIs
# ==========================================
@router.put(
    "/messages/{message_id}/read",
    status_code=status.HTTP_200_OK,
    summary="Mark single chat message as read"
)
async def mark_message_read(
    message_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = ChatService(db)
    await service.mark_message_read(message_id, current_user.id)
    return success_response(message="Chat message marked as read.")

@router.put(
    "/messages/read-all/{pickup_id}",
    status_code=status.HTTP_200_OK,
    summary="Mark all conversation messages as read"
)
async def mark_all_messages_read(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = ChatService(db)
    count = await service.mark_all_messages_read(pickup_id, current_user.id)
    return success_response(data={"marked_read_count": count}, message="Conversation marked as read.")

@router.get(
    "/messages/{message_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve message details"
)
async def get_message_details(
    message_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = ChatService(db)
    msg = await service.get_message_details(message_id, current_user.id)
    data = ChatMessageResponseData.model_validate(msg)
    return success_response(data=data.model_dump(), message="Chat message details loaded.")
