from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.models.user import User
from app.schemas.notification import DeviceRegisterPayload, NotificationPreferencesUpdate
from app.services.notification_service import NotificationService


# ==========================================
# 1. Extended Notification Center Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.notification_service.NotificationRepository")
@patch("app.services.notification_service.UserRepository")
async def test_register_device_success(mock_user_repo_class, mock_notification_repo_class, mock_db_session):
    user = User(id=1, fcm_token=None)
    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalar_one_or_none.return_value = user
    mock_db_session.execute.return_value = mock_scalar

    service = NotificationService(mock_db_session)
    payload = DeviceRegisterPayload(
        device_id="device-1234",
        platform="android",
        device_name="Google Pixel 6",
        fcm_token="token-pixel-6",
        app_version="1.0.0"
    )
    
    # Mock redis client calls
    with patch("app.core.session.redis_client.set", new_callable=AsyncMock) as mock_set, \
         patch("app.core.session.redis_client.sadd", new_callable=AsyncMock) as mock_sadd:
        res = await service.register_device(user_id=1, payload=payload)
        
        assert res["device_id"] == "device-1234"
        assert user.fcm_token == "token-pixel-6"
        mock_set.assert_called_once()
        mock_sadd.assert_called_once_with("user_device_ids:1", "device-1234")
        mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.notification_service.NotificationRepository")
async def test_remove_device_success(mock_notification_repo_class, mock_db_session):
    service = NotificationService(mock_db_session)
    
    with patch("app.core.session.redis_client.delete", new_callable=AsyncMock) as mock_delete, \
         patch("app.core.session.redis_client.srem", new_callable=AsyncMock) as mock_srem:
        await service.remove_device(user_id=1, device_id="device-1234")
        
        mock_delete.assert_called_once_with("user_devices:1:device-1234")
        mock_srem.assert_called_once_with("user_device_ids:1", "device-1234")

@pytest.mark.asyncio
@patch("app.services.notification_service.NotificationRepository")
async def test_get_preferences_default(mock_notification_repo_class, mock_db_session):
    service = NotificationService(mock_db_session)
    
    with patch("app.core.session.redis_client.get", new_callable=AsyncMock) as mock_get:
        mock_get.return_value = None # No cache
        res = await service.get_preferences(user_id=1)
        
        assert res["push_notifications"] is True
        assert res["promotional_messages"] is False

@pytest.mark.asyncio
@patch("app.services.notification_service.NotificationRepository")
async def test_update_preferences_success(mock_notification_repo_class, mock_db_session):
    service = NotificationService(mock_db_session)
    payload = NotificationPreferencesUpdate(
        push_notifications=False,
        email_notifications=True,
        reward_alerts=True,
        pickup_updates=False,
        promotional_messages=True,
        system_announcements=True
    )
    
    with patch("app.core.session.redis_client.set", new_callable=AsyncMock) as mock_set:
        res = await service.update_preferences(user_id=1, payload=payload)
        
        assert res["push_notifications"] is False
        assert res["promotional_messages"] is True
        mock_set.assert_called_once()
