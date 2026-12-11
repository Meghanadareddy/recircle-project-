from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import PermissionDeniedException
from app.models.chat_message import ChatMessage
from app.models.factory import Factory
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.models.waste_listing import WasteListing
from app.services.chat_service import ChatService


# ==========================================
# 1. Extended Chat Communications Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.chat_service.ChatRepository")
async def test_mark_message_read_success(mock_chat_repo_class, mock_db_session):
    mock_chat_repo = mock_chat_repo_class.return_value
    msg = ChatMessage(id=10, receiver_id=20, is_read=False)
    mock_chat_repo.get_message_by_id = AsyncMock(return_value=msg)

    service = ChatService(mock_db_session)
    updated = await service.mark_message_read(message_id=10, user_id=20)

    assert updated.is_read is True
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.chat_service.ChatRepository")
async def test_mark_message_read_unauthorized_fails(mock_chat_repo_class, mock_db_session):
    mock_chat_repo = mock_chat_repo_class.return_value
    msg = ChatMessage(id=10, receiver_id=20, is_read=False)
    mock_chat_repo.get_message_by_id = AsyncMock(return_value=msg)

    service = ChatService(mock_db_session)
    with pytest.raises(PermissionDeniedException):
        await service.mark_message_read(message_id=10, user_id=99)

@pytest.mark.asyncio
@patch("app.services.chat_service.PickupRepository")
@patch("app.services.chat_service.FactoryRepository")
@patch("app.services.chat_service.ChatRepository")
async def test_mark_all_messages_read_success(mock_chat_repo_class, mock_fac_repo, mock_pickup_repo, mock_db_session):
    pickup = PickupRequest(id=5, user_id=15, factory_id=4)
    pickup.listing = WasteListing(user_id=15)
    mock_pickup_repo.return_value.get_request_by_id = AsyncMock(return_value=pickup)

    factory = Factory(id=4, user_id=20)
    mock_fac_repo.return_value.get_factory_by_id = AsyncMock(return_value=factory)

    mock_chat_repo = mock_chat_repo_class.return_value
    mock_chat_repo.mark_messages_as_read = AsyncMock(return_value=5)

    service = ChatService(mock_db_session)
    count = await service.mark_all_messages_read(pickup_id=5, user_id=15)

    assert count == 5
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.chat_service.ChatRepository")
async def test_get_message_details_success(mock_chat_repo_class, mock_db_session):
    mock_chat_repo = mock_chat_repo_class.return_value
    msg = ChatMessage(id=10, sender_id=15, receiver_id=20, message="Hello")
    mock_chat_repo.get_message_by_id = AsyncMock(return_value=msg)

    service = ChatService(mock_db_session)
    res = await service.get_message_details(message_id=10, user_id=15)

    assert res.message == "Hello"

@pytest.mark.asyncio
@patch("app.services.chat_service.PickupRepository")
@patch("app.services.chat_service.FactoryRepository")
async def test_get_participants_success(mock_fac_repo, mock_pickup_repo, mock_db_session):
    pickup = PickupRequest(id=5, user_id=15, factory_id=4)
    pickup.listing = WasteListing(user_id=15)
    mock_pickup_repo.return_value.get_request_by_id = AsyncMock(return_value=pickup)

    factory = Factory(id=4, user_id=20)
    mock_fac_repo.return_value.get_factory_by_id = AsyncMock(return_value=factory)

    # Mock user loads
    sender_user = User(id=15, name="John Doe", role="user")
    receiver_user = User(id=20, name="Factory Operator", role="factory")

    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalar_one.side_effect = [sender_user, receiver_user]
    mock_db_session.execute.return_value = mock_scalar

    service = ChatService(mock_db_session)
    res = await service.get_participants(pickup_id=5, user_id=15)

    assert len(res["participants"]) == 2
    assert res["participants"][0]["name"] == "John Doe"
    assert res["participants"][1]["name"] == "Factory Operator"
