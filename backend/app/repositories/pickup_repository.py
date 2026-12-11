from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.pickup_request import PickupRequest
from app.models.processing_status import ProcessingStatus
from app.models.waste_listing import WasteListing


class PickupRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_request_by_id(self, request_id: int) -> PickupRequest | None:
        """
        Retrieves a pickup request by its primary key ID or waste_listing_id, checking soft deletion.
        Eagerly loads related models to prevent N+1 query overhead.
        """
        query = (
            select(PickupRequest)
            .where(PickupRequest.id == request_id, PickupRequest.deleted_at.is_(None))
            .options(
                selectinload(PickupRequest.listing),
                selectinload(PickupRequest.factory),
                selectinload(PickupRequest.user),
                selectinload(PickupRequest.processing_history).selectinload(ProcessingStatus.operator)
            )
        )
        result = await self.db.execute(query)
        request = result.scalar_one_or_none()

        if not request:
            # Fallback: check if request_id matches waste_listing_id
            query_listing = (
                select(PickupRequest)
                .where(PickupRequest.waste_listing_id == request_id, PickupRequest.deleted_at.is_(None))
                .order_by(PickupRequest.id.desc())
                .options(
                    selectinload(PickupRequest.listing),
                    selectinload(PickupRequest.factory),
                    selectinload(PickupRequest.user),
                    selectinload(PickupRequest.processing_history).selectinload(ProcessingStatus.operator)
                )
            )
            res_listing = await self.db.execute(query_listing)
            request = res_listing.scalar_one_or_none()

        return request

    async def get_requests_for_listing(self, waste_listing_id: int) -> list[PickupRequest]:
        """Retrieves all pickup requests submitted for a specific waste listing ID."""
        query = (
            select(PickupRequest)
            .where(PickupRequest.waste_listing_id == waste_listing_id, PickupRequest.deleted_at.is_(None))
            .options(
                selectinload(PickupRequest.factory)
            )
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def create_request(self, request: PickupRequest) -> PickupRequest:
        """Inserts a new pickup request record."""
        self.db.add(request)
        await self.db.flush()
        # Eager load relations for serialization
        return await self.get_request_by_id(request.id)  # type: ignore

    async def update_request(self, request: PickupRequest) -> PickupRequest:
        """Saves modifications made to a pickup request."""
        self.db.add(request)
        await self.db.flush()
        return request

    async def search_pickups(
        self,
        user_id: int | None = None,
        factory_id: int | None = None,
        or_factory_id: int | None = None,
        waste_listing_id: int | None = None,
        status: str | None = None,
        limit: int = 10,
        offset: int = 0
    ) -> tuple[list[PickupRequest], int]:
        """
        Retrieves paginated list of pickup requests matching criteria.
        Returns requests list and total count.
        """
        query = select(PickupRequest).where(PickupRequest.deleted_at.is_(None)).options(
            selectinload(PickupRequest.listing).selectinload(WasteListing.category),
            selectinload(PickupRequest.listing).selectinload(WasteListing.owner),
            selectinload(PickupRequest.factory),
            selectinload(PickupRequest.user),
            selectinload(PickupRequest.processing_history).selectinload(ProcessingStatus.operator)
        )

        if user_id is not None and or_factory_id is not None:
            query = query.where(or_(PickupRequest.user_id == user_id, PickupRequest.factory_id == or_factory_id))
        elif user_id is not None:
            query = query.where(PickupRequest.user_id == user_id)
        if factory_id is not None:
            query = query.where(PickupRequest.factory_id == factory_id)
        if waste_listing_id is not None:
            query = query.where(PickupRequest.waste_listing_id == waste_listing_id)
        if status:
            if status == "pending":
                query = query.where(PickupRequest.status.in_(["pending", "requested"]))
            elif status == "assigned":
                query = query.where(PickupRequest.status.in_(["assigned", "driver_assigned"]))
            elif status == "in_transit":
                query = query.where(PickupRequest.status.in_(["in_transit", "driver_on_the_way", "arrived", "collecting", "collected", "processing"]))
            elif status == "completed":
                query = query.where(PickupRequest.status.in_(["completed", "delivered"]))
            elif status == "cancelled":
                query = query.where(PickupRequest.status.in_(["cancelled", "rejected"]))
            else:
                query = query.where(PickupRequest.status == status)

        query = query.order_by(PickupRequest.created_at.desc())

        # Total Count
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await self.db.execute(count_query)
        total = count_res.scalar_one_or_none() or 0

        # Paginated results
        query = query.offset(offset).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all()), total
