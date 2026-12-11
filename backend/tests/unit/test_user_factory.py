from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import AppException, NotFoundException, PermissionDeniedException
from app.models.factory import Factory
from app.models.waste_category import WasteCategory
from app.schemas.factory import FactoryRegistration, FactoryUpdate
from app.schemas.user import UserProfileUpdate
from app.services.factory_service import FactoryService
from app.services.user_service import UserService


# ==========================================
# 1. User Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
async def test_get_profile_success(mock_repo_class, mock_db_session, test_user):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_id = AsyncMock(return_value=test_user)

    service = UserService(mock_db_session)
    user = await service.get_profile(1)
    assert user.id == 1
    assert user.email == "john.doe@example.com"

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
async def test_get_profile_not_found(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_id = AsyncMock(return_value=None)

    service = UserService(mock_db_session)
    with pytest.raises(NotFoundException):
        await service.get_profile(99)

@pytest.mark.asyncio
@patch("app.services.user_service.UserRepository")
async def test_update_profile_success(mock_repo_class, mock_db_session, test_user):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_id = AsyncMock(return_value=test_user)
    mock_repo.update_user = AsyncMock(return_value=test_user)

    service = UserService(mock_db_session)
    payload = UserProfileUpdate(name="John Updated", phone="+1234567890")
    user = await service.update_profile(1, payload)
    
    assert user.name == "John Updated"
    mock_db_session.commit.assert_called_once()

# ==========================================
# 2. Factory Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.factory_service.FactoryRepository")
@patch("app.services.factory_service.maps_service.geocode_address", new_callable=AsyncMock)
async def test_register_factory_success(mock_geocode, mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_factory_by_user_id = AsyncMock(return_value=None)
    mock_repo.register_factory = AsyncMock(return_value=MagicMock())
    mock_geocode.return_value = {"latitude": 12.9716, "longitude": 77.5946}

    # Mock category query
    category = WasteCategory(id=1, name="Plastic", slug="plastic", icon_url="icon", is_active=True)
    mock_db_session.execute = AsyncMock(return_value=MagicMock(scalars=lambda: MagicMock(all=lambda: [category])))

    service = FactoryService(mock_db_session)
    payload = FactoryRegistration(
        name="Eco Factory",
        description="Recycle Center",
        address="123 Road, Bangalore",
        city="Bangalore",
        state="Karnataka",
        pincode="560001",
        contact_email="eco@factory.com",
        contact_phone="+919876543210",
        operating_hours={"mon": "09:00-18:00"},
        accepted_categories=[1]
    )

    factory = await service.register_factory(user_id=10, payload=payload)
    assert factory is not None
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.factory_service.FactoryRepository")
async def test_register_factory_duplicate_owner(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_factory_by_user_id = AsyncMock(return_value=Factory(id=1))

    service = FactoryService(mock_db_session)
    payload = FactoryRegistration(
        name="Eco Factory",
        address="123 Road",
        city="Blr",
        state="Kar",
        pincode="560001",
        contact_email="eco@factory.com",
        contact_phone="+919876543210",
        operating_hours={"mon": "09:00-18:00"},
        accepted_categories=[1]
    )

    with pytest.raises(AppException) as exc:
        await service.register_factory(user_id=10, payload=payload)
    assert exc.value.code == "FACTORY_ALREADY_EXISTS"

@pytest.mark.asyncio
@patch("app.services.factory_service.FactoryRepository")
async def test_update_factory_unauthorized(mock_repo_class, mock_db_session):
    factory = Factory(id=5, user_id=20, name="Eco")
    mock_repo = mock_repo_class.return_value
    mock_repo.get_factory_by_id = AsyncMock(return_value=factory)

    service = FactoryService(mock_db_session)
    payload = FactoryUpdate(name="New Eco")

    with pytest.raises(PermissionDeniedException):
        await service.update_factory(factory_id=5, user_id=99, payload=payload)  # user_id 99 is not owner (20)
