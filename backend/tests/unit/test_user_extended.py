from unittest.mock import AsyncMock, patch

import pytest

from app.core.exceptions import NotFoundException
from app.models.user import User
from app.services.user_service import UserService


# ==========================================
# 1. Extended UserService Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
async def test_get_profile_success(mock_user_repo_class, mock_db_session):
    mock_repo = mock_user_repo_class.return_value
    user = User(id=15, name="Dave", email="dave@example.com")
    mock_repo.get_user_by_id = AsyncMock(return_value=user)

    service = UserService(mock_db_session)
    res = await service.get_profile(15)
    
    assert res.id == 15
    assert res.name == "Dave"

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
async def test_get_profile_not_found_raises(mock_user_repo_class, mock_db_session):
    mock_repo = mock_user_repo_class.return_value
    mock_repo.get_user_by_id = AsyncMock(return_value=None)

    service = UserService(mock_db_session)
    with pytest.raises(NotFoundException):
        await service.get_profile(999)

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
async def test_remove_avatar_success(mock_user_repo_class, mock_db_session):
    mock_repo = mock_user_repo_class.return_value
    user = User(id=15, avatar_url="http://cloudinary.com/avatar.jpg")
    mock_repo.get_user_by_id = AsyncMock(return_value=user)
    mock_repo.update_user = AsyncMock(return_value=user)

    service = UserService(mock_db_session)
    with patch("app.core.cloudinary.cloudinary_service.delete_image", new_callable=AsyncMock) as mock_delete:
        await service.remove_avatar(15)
        assert user.avatar_url is None
        mock_delete.assert_called_once_with("http://cloudinary.com/avatar.jpg")
        mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
@patch("app.core.session.redis_client.delete", new_callable=AsyncMock)
@patch("app.core.session.redis_client.keys", new_callable=AsyncMock)
async def test_soft_delete_user_success(mock_keys, mock_delete, mock_user_repo_class, mock_db_session):
    mock_repo = mock_user_repo_class.return_value
    user = User(id=15, deleted_at=None)
    mock_repo.get_user_by_id = AsyncMock(return_value=user)
    mock_repo.update_user = AsyncMock(return_value=user)
    mock_keys.return_value = ["session:15:uuid1"]

    service = UserService(mock_db_session)
    await service.soft_delete_user(15)
    
    assert user.deleted_at is not None
    mock_delete.assert_called_once_with("session:15:uuid1")
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
@patch("app.core.session.redis_client.delete", new_callable=AsyncMock)
@patch("app.core.session.redis_client.keys", new_callable=AsyncMock)
async def test_deactivate_user_success(mock_keys, mock_delete, mock_user_repo_class, mock_db_session):
    mock_repo = mock_user_repo_class.return_value
    user = User(id=15, is_active=True)
    mock_repo.get_user_by_id = AsyncMock(return_value=user)
    mock_repo.update_user = AsyncMock(return_value=user)
    mock_keys.return_value = ["session:15:uuid1"]

    service = UserService(mock_db_session)
    await service.deactivate_user(15)
    
    assert user.is_active is False
    mock_delete.assert_called_once_with("session:15:uuid1")
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
async def test_reactivate_user_success(mock_user_repo_class, mock_db_session):
    mock_repo = mock_user_repo_class.return_value
    user = User(id=15, is_active=False)
    mock_repo.get_user_by_id = AsyncMock(return_value=user)
    mock_repo.update_user = AsyncMock(return_value=user)

    service = UserService(mock_db_session)
    await service.reactivate_user(15)
    
    assert user.is_active is True
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
@patch("app.core.session.redis_client.get", new_callable=AsyncMock)
@patch("app.core.session.redis_client.set", new_callable=AsyncMock)
async def test_preferences_governance_success(mock_set, mock_get, mock_user_repo_class, mock_db_session):
    mock_get.return_value = None  # No preferences in cache yet

    service = UserService(mock_db_session)
    prefs = await service.get_preferences(15)
    
    assert prefs["push_notifications"] is True
    mock_set.assert_called_once()

    # Update preferences
    payload = {"theme": "light", "language": "fr"}
    mock_get.return_value = '{"push_notifications": true, "email_notifications": true, "theme": "dark", "language": "en"}'
    
    updated_prefs = await service.update_preferences(15, payload)
    assert updated_prefs["theme"] == "light"
    assert updated_prefs["language"] == "fr"
    assert updated_prefs["push_notifications"] is True
