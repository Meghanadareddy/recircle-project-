from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.pickup_request import PickupRequest
from app.models.processing_status import ProcessingStatus


class ProcessingRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_processing_status(self, status: ProcessingStatus) -> ProcessingStatus:
        """Inserts a new processing timeline stage record into the database."""
        self.db.add(status)
        await self.db.flush()
        # Eager load operator relationship
        query = select(ProcessingStatus).where(ProcessingStatus.id == status.id).options(
            selectinload(ProcessingStatus.operator)
        )
        res = await self.db.execute(query)
        return res.scalar_one()

    async def get_timeline_by_request_id(self, pickup_request_id: int) -> list[ProcessingStatus]:
        """Retrieves chronological processing audit log stages for a pickup request."""
        query = (
            select(ProcessingStatus)
            .where(ProcessingStatus.pickup_request_id == pickup_request_id)
            .options(selectinload(ProcessingStatus.operator))
            .order_by(ProcessingStatus.created_at.asc())
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def list_all_processing_statuses(self, limit: int = 10, offset: int = 0) -> tuple[list[ProcessingStatus], int]:
        """Retrieves paginated processing status records across all factories."""
        query = select(ProcessingStatus).options(selectinload(ProcessingStatus.operator))
        
        # Count query
        count_q = select(func.count(ProcessingStatus.id))
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(ProcessingStatus.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_factory_processing_history(self, factory_id: int, limit: int = 10, offset: int = 0) -> tuple[list[ProcessingStatus], int]:
        """Retrieves paginated processing status records for a specific factory center."""
        query = (
            select(ProcessingStatus)
            .join(PickupRequest, ProcessingStatus.pickup_request_id == PickupRequest.id)
            .where(PickupRequest.factory_id == factory_id)
            .options(selectinload(ProcessingStatus.operator))
        )
        
        # Count query
        count_q = (
            select(func.count(ProcessingStatus.id))
            .join(PickupRequest, ProcessingStatus.pickup_request_id == PickupRequest.id)
            .where(PickupRequest.factory_id == factory_id)
        )
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(ProcessingStatus.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total
