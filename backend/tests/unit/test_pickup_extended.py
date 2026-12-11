from datetime import date
from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.models.factory import Factory
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.schemas.pickup import PickupSchedulePayload
from app.services.pickup_service import PickupService


# ==========================================
# 1. Extended Pickup Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.pickup_service.PickupRepository")
@patch("app.services.pickup_service.FactoryRepository")
async def test_reschedule_pickup_success(mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, factory_id=5, status="scheduled")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)

    mock_factory_repo = mock_factory_repo_class.return_value
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=Factory(id=5, user_id=10))

    service = PickupService(mock_db_session)
    payload = PickupSchedulePayload(
        scheduled_date=date.today(),
        scheduled_time_slot="10:00-13:00"
    )
    
    updated = await service.reschedule_pickup(request_id=1, user_id=10, payload=payload)
    
    assert updated.scheduled_time_slot == "10:00-13:00"
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.pickup_service.PickupRepository")
@patch("app.services.pickup_service.FactoryRepository")
async def test_mark_arrived_success(mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, factory_id=5, status="in_transit")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)

    mock_factory_repo = mock_factory_repo_class.return_value
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=Factory(id=5, user_id=10))

    service = PickupService(mock_db_session)
    result = await service.mark_arrived(request_id=1, factory_id=5)
    assert result.id == 1

@pytest.mark.asyncio
@patch("app.services.pickup_service.PickupRepository")
@patch("app.services.pickup_service.FactoryRepository")
async def test_verify_weight_success(mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, factory_id=5, status="in_transit")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)

    mock_factory_repo = mock_factory_repo_class.return_value
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=Factory(id=5, user_id=10))

    service = PickupService(mock_db_session)
    updated = await service.verify_weight(request_id=1, user_id=10, actual_weight_kg=45.50)
    
    assert updated.actual_weight_kg == Decimal("45.50")
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.pickup_service.PickupRepository")
@patch("app.services.pickup_service.AdminRepository")
async def test_restore_pickup_success(mock_admin_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, status="cancelled")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)
    req.listing = MagicMock()

    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()

    admin = User(id=3, role="admin")
    service = PickupService(mock_db_session)
    
    updated = await service.restore_pickup(request_id=1, admin=admin)
    
    assert updated.status == "scheduled"
    mock_admin_repo.create_action_log.assert_called_once()
    mock_db_session.commit.assert_called_once()
