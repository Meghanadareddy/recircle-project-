from datetime import datetime
from unittest.mock import AsyncMock, patch

import pytest

from app.core.exceptions import AppException
from app.models.factory import Factory
from app.models.pickup_request import PickupRequest
from app.models.processing_status import ProcessingStatus
from app.schemas.pickup import ProcessingStatusCreate
from app.services.processing_service import ProcessingService


# ==========================================
# 1. Processing Stage Workflow Sequence Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.processing_service.PickupRepository")
@patch("app.services.processing_service.FactoryRepository")
@patch("app.services.processing_service.ProcessingRepository")
@patch("app.services.processing_service.AdminRepository")
async def test_add_processing_stage_sequence_success(mock_admin_repo_class, mock_proc_repo_class, mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, factory_id=10, status="completed")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)

    mock_factory_repo = mock_factory_repo_class.return_value
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=Factory(id=10, user_id=20))

    mock_proc_repo = mock_proc_repo_class.return_value
    # No existing stages
    mock_proc_repo.get_timeline_by_request_id = AsyncMock(return_value=[])

    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()
    
    saved_stage = ProcessingStatus(id=100, pickup_request_id=1, stage="received", created_at=datetime.utcnow())
    mock_proc_repo.create_processing_status = AsyncMock(return_value=saved_stage)

    service = ProcessingService(db=mock_db_session)
    payload = ProcessingStatusCreate(stage="received", note="Arrived at main warehouse")
    
    # Mock ws_manager broadcast
    with patch("app.websockets.connection_manager.ws_manager.broadcast_to_room", new_callable=AsyncMock) as mock_broadcast:
        res = await service.add_processing_stage(request_id=1, user_id=20, payload=payload)
        assert res.stage == "received"
        mock_broadcast.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.processing_service.PickupRepository")
@patch("app.services.processing_service.FactoryRepository")
@patch("app.services.processing_service.ProcessingRepository")
async def test_add_processing_stage_empty_stage_raises(mock_proc_repo_class, mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, factory_id=10, status="completed")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)

    mock_factory_repo = mock_factory_repo_class.return_value
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=Factory(id=10, user_id=20))

    service = ProcessingService(db=mock_db_session)
    payload = ProcessingStatusCreate(stage="   ", note="Empty stage")
    
    with pytest.raises(AppException) as exc:
        await service.add_processing_stage(request_id=1, user_id=20, payload=payload)
    assert exc.value.code == "INVALID_STAGE"

@pytest.mark.asyncio
@patch("app.services.processing_service.PickupRepository")
@patch("app.services.processing_service.FactoryRepository")
@patch("app.services.processing_service.ProcessingRepository")
@patch("app.services.processing_service.AdminRepository")
async def test_add_processing_stage_custom_stage_success(mock_admin_repo_class, mock_proc_repo_class, mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, factory_id=10, status="collected")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)

    mock_factory_repo = mock_factory_repo_class.return_value
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=Factory(id=10, user_id=20))

    mock_proc_repo = mock_proc_repo_class.return_value
    saved_stage = ProcessingStatus(id=101, pickup_request_id=1, stage="washing", created_at=datetime.utcnow())
    mock_proc_repo.create_processing_status = AsyncMock(return_value=saved_stage)

    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()

    service = ProcessingService(db=mock_db_session)
    payload = ProcessingStatusCreate(stage="washing", note="Industrial decontamination")
    
    with patch("app.websockets.connection_manager.ws_manager.broadcast_to_room", new_callable=AsyncMock):
        res = await service.add_processing_stage(request_id=1, user_id=20, payload=payload)
        assert res.stage == "washing"
