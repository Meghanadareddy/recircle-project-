from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, require_admin, require_factory
from app.core.responses import paginated_response, success_response
from app.models.user import User
from app.schemas.pickup import (
    ProcessingStageCreatePayload,
    ProcessingStatusCreate,
    ProcessingStatusResponseData,
)
from app.services.processing_service import ProcessingService

router = APIRouter(prefix="/processing", tags=["Waste Recycling & Processing Logistics"])

# ==========================================
# 1. Factory Processing APIs
# ==========================================
@router.api_route(
    "",
    methods=["POST"],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new processing stage for a pickup"
)
@router.api_route(
    "/",
    methods=["POST"],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new processing stage for a pickup"
)
async def create_processing_stage(
    payload: ProcessingStageCreatePayload,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = ProcessingService(db)
    # Convert payload to ProcessingStatusCreate
    status_payload = ProcessingStatusCreate(stage=payload.stage, note=payload.note)
    status_item = await service.add_processing_stage(
        payload.pickup_request_id,
        current_factory.id,
        status_payload
    )
    data = ProcessingStatusResponseData.model_validate(status_item)
    return success_response(
        data=data.model_dump(),
        message="Processing timeline stage logged.",
        status_code=status.HTTP_201_CREATED
    )

@router.get(
    "/factory/history",
    status_code=status.HTTP_200_OK,
    summary="Retrieve factory processing history (Factory only)"
)
async def get_factory_history(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = ProcessingService(db)
    records, total = await service.get_factory_history(current_factory, limit, offset)
    data = [ProcessingStatusResponseData.model_validate(r).model_dump() for r in records]
    return paginated_response(
        data=data,
        total=total,
        limit=limit,
        offset=offset,
        message="Factory processing history retrieved."
    )

@router.get(
    "/factory/dashboard",
    status_code=status.HTTP_200_OK,
    summary="Retrieve factory processing dashboard stats (Factory only)"
)
async def get_factory_dashboard(
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = ProcessingService(db)
    data = await service.get_factory_dashboard(current_factory)
    return success_response(data=data, message="Processing dashboard summary retrieved.")

# ==========================================
# 2. Administrative APIs
# ==========================================
@router.get(
    "/all",
    status_code=status.HTTP_200_OK,
    summary="Retrieve all processing records (Admin only)"
)
async def get_all_records(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = ProcessingService(db)
    records, total = await service.list_all_records(limit, offset)
    data = [ProcessingStatusResponseData.model_validate(r).model_dump() for r in records]
    return paginated_response(
        data=data,
        total=total,
        limit=limit,
        offset=offset,
        message="All processing records retrieved."
    )

@router.get(
    "/analytics",
    status_code=status.HTTP_200_OK,
    summary="Processing analytics and operational KPIs (Admin only)"
)
async def get_analytics(
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = ProcessingService(db)
    data = await service.get_processing_analytics()
    return success_response(data=data, message="Processing analytics compiled successfully.")

# ==========================================
# 3. Timeline Retrieve API
# ==========================================
@router.get(
    "/{pickup_request_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve complete processing timeline for a pickup"
)
async def get_timeline(
    pickup_request_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = ProcessingService(db)
    timeline = await service.get_timeline(pickup_request_id, current_user.id)
    data = [ProcessingStatusResponseData.model_validate(step).model_dump() for step in timeline]
    return success_response(
        data=data,
        message="Processing timeline retrieved."
    )
