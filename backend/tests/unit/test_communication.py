from datetime import datetime
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import PermissionDeniedException
from app.models.chat_message import ChatMessage
from app.models.factory import Factory
from app.models.notification import Notification
from app.models.pickup_request import PickupRequest
from app.models.waste_listing import WasteListing
from app.schemas.chat import ChatMessageSend
from app.services.chat_service import ChatService
from app.services.notification_service import NotificationService


# ==========================================
# 1. Notification Center Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.notification_service.NotificationRepository")
@patch("app.services.notification_service.UserRepository")
async def test_create_notification_success(mock_user_repo_class, mock_noti_repo_class, mock_db_session):
    mock_noti_repo = mock_noti_repo_class.return_value
    mock_user_repo = mock_user_repo_class.return_value

    recipient = MagicMock(fcm_token="device_fcm_token_123")
    mock_user_repo.get_user_by_id = AsyncMock(return_value=recipient)

    notification = Notification(id=1, user_id=10, title="Test", body="Msg", type="system")
    mock_noti_repo.get_existing_notification = AsyncMock(return_value=None)
    mock_noti_repo.create_notification = AsyncMock(return_value=notification)

    service = NotificationService(mock_db_session)
    
    with patch("app.websockets.connection_manager.ws_manager.active_rooms", new=[]):
        with patch("app.tasks.notification_tasks.send_push_notification_task.delay") as mock_delay:
            result = await service.create_notification(
                user_id=10,
                title="Test",
                body="Msg",
                type="system"
            )
            assert result.id == 1
            mock_db_session.commit.assert_called_once()
            mock_delay.assert_called_once_with(
                fcm_token="device_fcm_token_123",
                title="Test",
                body="Msg",
                notification_id=1
            )

# ==========================================
# 2. Chat Communications Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.chat_service.PickupRepository")
@patch("app.services.chat_service.FactoryRepository")
async def test_assert_participant_unauthorized_fails(mock_fac_repo, mock_pickup_repo, mock_db_session):
    pickup = PickupRequest(id=1, user_id=15, factory_id=4)
    pickup.listing = WasteListing(user_id=15)
    mock_pickup_repo.return_value.get_request_by_id = AsyncMock(return_value=pickup)

    factory = Factory(id=4, user_id=20)
    mock_fac_repo.return_value.get_factory_by_id = AsyncMock(return_value=factory)

    service = ChatService(mock_db_session)
    
    # User ID 99 is not owner (15) nor factory owner (20)
    with pytest.raises(PermissionDeniedException):
        await service._assert_participant_and_get_receiver(pickup_id=1, sender_id=99)

@pytest.mark.asyncio
@patch("app.services.chat_service.PickupRepository")
@patch("app.services.chat_service.FactoryRepository")
@patch("app.services.chat_service.ChatRepository")
@patch("app.services.chat_service.chat_ws_manager.broadcast_to_room", new_callable=AsyncMock)
async def test_send_chat_message_success(mock_broadcast, mock_chat_repo_class, mock_fac_repo, mock_pickup_repo, mock_db_session):
    mock_chat_repo = mock_chat_repo_class.return_value

    pickup = PickupRequest(id=5, user_id=15, factory_id=4)
    pickup.listing = WasteListing(user_id=15)
    mock_pickup_repo.return_value.get_request_by_id = AsyncMock(return_value=pickup)

    factory = Factory(id=4, user_id=20)
    mock_fac_repo.return_value.get_factory_by_id = AsyncMock(return_value=factory)

    saved = ChatMessage(id=100, pickup_request_id=5, sender_id=15, receiver_id=20, message="Hi", created_at=datetime.utcnow())
    mock_chat_repo.save_message = AsyncMock(return_value=saved)

    service = ChatService(mock_db_session)
    payload = ChatMessageSend(message="Hi")

    msg = await service.send_chat_message(pickup_id=5, sender_id=15, payload=payload)
    
    assert msg.id == 100
    mock_db_session.commit.assert_called_once()
    mock_broadcast.assert_called_once_with(
        room="chat_5",
        message={
            "event": "message",
            "message_id": 100,
            "pickup_id": 5,
            "sender_id": 15,
            "receiver_id": 20,
            "message": "Hi",
            "created_at": saved.created_at.isoformat()
        }
    )
