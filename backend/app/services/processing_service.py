import json

from fastapi import status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException, NotFoundException, PermissionDeniedException
from app.core.logger import logger
from app.models.admin_action_log import AdminActionLog
from app.models.pickup_request import PickupRequest
from app.models.processing_status import ProcessingStatus
from app.models.user import User
from app.repositories.admin_repository import AdminRepository
from app.repositories.factory_repository import FactoryRepository
from app.repositories.pickup_repository import PickupRepository
from app.repositories.processing_repository import ProcessingRepository
from app.schemas.pickup import ProcessingStatusCreate

# For websocket coordinates real-time propagation
from app.websockets.connection_manager import ws_manager


class ProcessingService:
    STAGES = [
        "received",
        "inspection",
        "weight verified",
        "classified",
        "sorting",
        "washing",
        "cleaning",
        "shredding",
        "pelletizing",
        "crushing",
        "melting",
        "recycling",
        "material recovery",
        "quality check",
        "completed"
    ]

    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = ProcessingRepository(db)
        self.pickup_repo = PickupRepository(db)
        self.factory_repo = FactoryRepository(db)
        self.admin_repository = AdminRepository(db)

    async def add_processing_stage(
        self, 
        request_id: int, 
        user_id: int, 
        payload: ProcessingStatusCreate
    ) -> ProcessingStatus:
        """
        Logs a new waste recycling processing stage milestone for a completed pickup request.
        Asserts factory ownership authorization and sequential workflow validation.
        """
        req = await self.pickup_repo.get_request_by_id(request_id)
        if not req:
            raise NotFoundException(message="Pickup request not found.")

        # Assert factory ownership
        factory = await self.factory_repo.get_factory_by_id(req.factory_id)
        if not factory or factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own the factory center logging this timeline.")

        # Verify pickup request state (cannot process if cancelled or rejected)
        if req.status in ["cancelled", "rejected"]:
            raise AppException(
                code="INVALID_STATE",
                message=f"Cannot update recycling processing timeline for a pickup in '{req.status}' state.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Automatically transition pickup status to 'processing' if active/collected
        if req.status in ["accepted", "scheduled", "in_transit", "collected"]:
            req.status = "processing"
            if req.listing:
                req.listing.status = "processing"
                self.db.add(req.listing)
            self.db.add(req)

        # Validate stage parameter
        current_stage = payload.stage.strip() if payload.stage else ""
        if not current_stage:
            raise AppException(
                code="INVALID_STAGE",
                message="Processing stage name cannot be empty.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        if current_stage.lower() == "completed":
            req.status = "completed"
            req.completed_at = func.now()
            if req.listing:
                req.listing.status = "completed"
                self.db.add(req.listing)
            self.db.add(req)

        status_item = ProcessingStatus(
            pickup_request_id=request_id,
            stage=payload.stage,
            note=payload.note,
            updated_by=user_id
        )

        created = await self.repository.create_processing_status(status_item)
        
        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Stage Updated",
            target_type="processing",
            target_id=created.id,
            note=json.dumps({"stage": payload.stage, "pickup_id": request_id})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()

        # Notify recycler user of processing stage update (Events 8, 9, 10)
        try:
            if req.listing and req.listing.user_id:
                from app.services.notification_service import NotificationService
                notif_service = NotificationService(self.db)
                stage_lower = current_stage.lower()
                title = f"Waste Processing: {current_stage.capitalize()}"
                body = f"Your waste listing is now at stage '{current_stage}'."

                if stage_lower == "received":
                    title = "Waste Received"
                    body = "Your collected waste has been received at the factory facility."
                elif stage_lower == "sorting":
                    title = "Waste Sorting Started"
                    body = "Your collected waste is now being sorted."
                elif stage_lower == "processing":
                    title = "Waste Processing Started"
                    body = "Your collected waste is now being processed."
                elif stage_lower in ["recycled", "completed"]:
                    title = "Waste Successfully Recycled"
                    body = "Your waste has completed the recycling process."

                await notif_service.create_notification(
                    user_id=req.listing.user_id,
                    title=title,
                    body=body,
                    type="status",
                    reference_id=request_id,
                    reference_type="pickup_request"
                )
        except Exception as ne:
            logger.error("Failed to dispatch processing notification", error=str(ne))

        # Broadcast stage changes over WebSockets Room
        await ws_manager.broadcast_to_room(
            room=f"pickup_{request_id}",
            message={
                "event": "processing_update",
                "pickup_id": request_id,
                "stage": payload.stage,
                "note": payload.note,
                "timestamp": created.created_at.isoformat()
            }
        )

        logger.info("Processing stage logged", request_id=request_id, stage=payload.stage)
        return created

    async def get_timeline(self, request_id: int, user_id: int) -> list[ProcessingStatus]:
        """Retrieves timeline log steps. Asserts authorization."""
        req = await self.pickup_repo.get_request_by_id(request_id)
        if not req:
            raise NotFoundException(message="Pickup request not found.")

        # Lister or factory owner checks
        is_lister = req.listing.user_id == user_id
        is_factory_owner = False
        factory = await self.factory_repo.get_factory_by_id(req.factory_id)
        if factory and factory.user_id == user_id:
            is_factory_owner = True

        if not is_lister and not is_factory_owner:
            raise PermissionDeniedException(message="Unauthorized. You cannot view processing log records.")

        return await self.repository.get_timeline_by_request_id(request_id)

    async def get_factory_history(self, factory_user: User, limit: int = 10, offset: int = 0) -> tuple[list[ProcessingStatus], int]:
        """Retrieves paginated processing records completed by a factory center."""
        factory = await self.factory_repo.get_factory_by_user_id(factory_user.id)
        if not factory:
            raise NotFoundException(message="Factory profile not found.")
        return await self.repository.get_factory_processing_history(factory.id, limit, offset)

    async def get_factory_dashboard(self, factory_user: User) -> dict:
        """Retrieves processing dashboard counters metrics."""
        factory = await self.factory_repo.get_factory_by_user_id(factory_user.id)
        if not factory:
            raise NotFoundException(message="Factory profile not found.")
            
        # Count frequency of each processing stage
        query = (
            select(ProcessingStatus.stage, func.count(ProcessingStatus.id))
            .join(PickupRequest, ProcessingStatus.pickup_request_id == PickupRequest.id)
            .where(PickupRequest.factory_id == factory.id)
            .group_by(ProcessingStatus.stage)
        )
        res = await self.db.execute(query)
        stage_counts = {stage: count for stage, count in res.all()}
        
        return {
            "factory_id": factory.id,
            "stage_metrics": stage_counts
        }

    async def list_all_records(self, limit: int = 10, offset: int = 0) -> tuple[list[ProcessingStatus], int]:
        """Retrieves all processing records chronologically (Admin only)."""
        return await self.repository.list_all_processing_statuses(limit, offset)

    async def get_processing_analytics(self) -> dict:
        """Compiles analytics distribution breakdown metrics across all processing stages (Admin only)."""
        query = select(ProcessingStatus.stage, func.count(ProcessingStatus.id)).group_by(ProcessingStatus.stage)
        res = await self.db.execute(query)
        distribution = {stage: count for stage, count in res.all()}
        
        return {
            "total_stages_logged": sum(distribution.values()),
            "distribution_by_stage": distribution
        }
