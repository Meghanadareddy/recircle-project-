from datetime import datetime
from decimal import Decimal
from unittest.mock import AsyncMock, patch

import pytest

from app.core.exceptions import AppException
from app.core.pickup_state_machine import PickupStateMachine
from app.models.factory import Factory
from app.models.pickup_request import PickupRequest
from app.models.processing_status import ProcessingStatus
from app.models.user import User
from app.models.waste_category import WasteCategory
from app.models.waste_listing import WasteListing
from app.schemas.pickup import (
    PickupCompletionPayload,
    PickupRequestCreate,
    ProcessingStatusCreate,
)
from app.services.pickup_service import PickupService
from app.services.processing_service import ProcessingService


# ==========================================
# 1. State Machine Unit Tests
# ==========================================
def test_state_machine_valid_transitions():
    # Should not raise exception
    PickupStateMachine.validate_transition("pending", "accepted")
    PickupStateMachine.validate_transition("accepted", "scheduled")
    PickupStateMachine.validate_transition("scheduled", "in_transit")
    PickupStateMachine.validate_transition("in_transit", "completed")
    PickupStateMachine.validate_transition("pending", "cancelled")
    PickupStateMachine.validate_transition("scheduled", "cancelled")

def test_state_machine_invalid_transitions():
    with pytest.raises(AppException) as exc:
        PickupStateMachine.validate_transition("completed", "scheduled")
    assert exc.value.code == "INVALID_STATUS_TRANSITION"

    with pytest.raises(AppException):
        PickupStateMachine.validate_transition("cancelled", "in_transit")

# ==========================================
# 2. Pickup Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.pickup_service.PickupRepository")
@patch("app.services.pickup_service.FactoryRepository")
@patch("app.services.pickup_service.WasteRepository")
async def test_send_pickup_request_success(mock_waste_repo_class, mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    mock_factory_repo = mock_factory_repo_class.return_value
    mock_waste_repo = mock_waste_repo_class.return_value

    # Factory owner account
    factory = Factory(id=3, user_id=20, is_active=True)
    mock_factory_repo.get_factory_by_user_id = AsyncMock(return_value=factory)

    # Active listing
    listing = WasteListing(id=10, user_id=1, status="active")
    mock_waste_repo.get_listing_by_id = AsyncMock(return_value=listing)

    request = PickupRequest(id=100, status="pending")
    mock_pickup_repo.create_request = AsyncMock(return_value=request)
    mock_pickup_repo.get_requests_for_listing = AsyncMock(return_value=[])
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=request)
    mock_waste_repo.update_listing = AsyncMock(return_value=listing)

    service = PickupService(mock_db_session)
    payload = PickupRequestCreate(waste_listing_id=10, offered_price=Decimal("200.00"))

    res = await service.send_pickup_request(user_id=20, payload=payload)
    assert res.id == 100
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.pickup_service.PickupRepository")
@patch("app.services.pickup_service.UserRepository")
@patch("app.services.pickup_service.FactoryRepository")
async def test_complete_pickup_rewards_calculation(mock_fac_repo, mock_user_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    mock_user_repo = mock_user_repo_class.return_value

    # Setup mocks
    category = WasteCategory(id=1, name="Paper", reward_rate=Decimal("10.00"))
    listing = WasteListing(id=12, user_id=15, category=category)
    request = PickupRequest(id=50, factory_id=5, user_id=15, offered_price=Decimal("150.00"), status="in_transit", listing=listing)
    
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=request)
    mock_pickup_repo.update_request = AsyncMock(return_value=request)

    # Lister profile details
    lister = User(id=15, reward_points=50, wallet_balance=Decimal("0.00"))
    mock_user_repo.get_user_by_id = AsyncMock(return_value=lister)

    # Factory center owner Ramesh owns factory ID 5
    factory = Factory(id=5, user_id=40)
    mock_fac_repo.return_value.get_factory_by_id = AsyncMock(return_value=factory)

    service = PickupService(mock_db_session)
    payload = PickupCompletionPayload(actual_weight_kg=Decimal("12.50"))

    completed_req = await service.complete_pickup(request_id=50, user_id=40, payload=payload)

    assert completed_req.status == "completed"
    assert completed_req.actual_weight_kg == Decimal("12.50")
    
    # Points = 12.5 * 10 = 125, total = 50 + 125 = 175
    assert lister.reward_points == 175
    assert lister.wallet_balance == Decimal("150.00")
    mock_db_session.commit.assert_called_once()

# ==========================================
# 3. Processing Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.processing_service.ProcessingRepository")
@patch("app.services.processing_service.PickupRepository")
@patch("app.services.processing_service.FactoryRepository")
@patch("app.services.processing_service.ws_manager.broadcast_to_room", new_callable=AsyncMock)
async def test_add_processing_stage_success(mock_ws, mock_fac_repo_class, mock_pickup_repo_class, mock_proc_repo_class, mock_db_session):
    mock_proc_repo = mock_proc_repo_class.return_value
    mock_pickup_repo = mock_pickup_repo_class.return_value
    mock_fac_repo = mock_fac_repo_class.return_value

    # Completed request
    request = PickupRequest(id=70, factory_id=8, status="completed")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=request)

    # Owner Ramesh owns factory 8
    factory = Factory(id=8, user_id=50)
    mock_fac_repo.get_factory_by_id = AsyncMock(return_value=factory)

    # Mock sequential history: received -> inspection -> weight verified -> classified
    mock_proc_repo.get_timeline_by_request_id = AsyncMock(return_value=[
        ProcessingStatus(id=1, stage="received"),
        ProcessingStatus(id=2, stage="inspection"),
        ProcessingStatus(id=3, stage="weight verified"),
        ProcessingStatus(id=4, stage="classified")
    ])

    stage_item = ProcessingStatus(id=5, stage="sorting", created_at=datetime.utcnow())
    mock_proc_repo.create_processing_status = AsyncMock(return_value=stage_item)

    service = ProcessingService(mock_db_session)
    payload = ProcessingStatusCreate(stage="sorting", note="Sorting categories")

    res = await service.add_processing_stage(request_id=70, user_id=50, payload=payload)
    assert res is not None
    mock_db_session.commit.assert_called_once()
    mock_ws.assert_called_once()
