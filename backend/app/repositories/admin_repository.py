from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.admin_action_log import AdminActionLog
from app.models.factory import Factory
from app.models.factory_review import FactoryReview
from app.models.user import User
from app.models.waste_listing import WasteListing


class AdminRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_action_log(self, log: AdminActionLog) -> AdminActionLog:
        """Inserts an immutable administrator governance audit trail log."""
        self.db.add(log)
        await self.db.flush()
        return log

    async def list_action_logs(self, limit: int = 20, offset: int = 0) -> tuple[list[AdminActionLog], int]:
        """Lists audit trails chronologically."""
        query = select(AdminActionLog)
        
        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await self.db.execute(count_query)
        total = count_res.scalar_one_or_none() or 0

        # Paginated results
        query = query.options(selectinload(AdminActionLog.admin)).order_by(AdminActionLog.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def update_factory_verification(self, factory_id: int, is_verified: bool) -> bool:
        """Approves or rejects a factory verification status."""
        query = update(Factory).where(Factory.id == factory_id).values(is_verified=int(is_verified))
        res = await self.db.execute(query)
        return (getattr(res, "rowcount", 0) or 0) > 0

    async def update_user_activity(self, user_id: int, is_active: bool) -> bool:
        """Suspends or reactivates a user account."""
        query = update(User).where(User.id == user_id).values(is_active=int(is_active))
        res = await self.db.execute(query)
        return (getattr(res, "rowcount", 0) or 0) > 0

    async def update_listing_status(self, listing_id: int, status: str) -> bool:
        """Moderates or updates a waste listing state."""
        query = update(WasteListing).where(WasteListing.id == listing_id).values(status=status)
        res = await self.db.execute(query)
        return (getattr(res, "rowcount", 0) or 0) > 0

    async def create_factory_review(self, review: FactoryReview) -> FactoryReview:
        """Inserts a new factory feedback review."""
        self.db.add(review)
        await self.db.flush()
        return review

    async def list_factory_reviews(
        self, 
        factory_id: int, 
        limit: int = 10, 
        offset: int = 0
    ) -> tuple[list[FactoryReview], int]:
        """Lists feedback review logs left on a specific factory processing center."""
        query = select(FactoryReview).where(FactoryReview.factory_id == factory_id)

        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await self.db.execute(count_query)
        total = count_res.scalar_one_or_none() or 0

        # Paginated results
        query = query.options(
            selectinload(FactoryReview.user),
            selectinload(FactoryReview.pickup_request)
        ).order_by(FactoryReview.created_at.desc()).offset(offset).limit(limit)
        
        res = await self.db.execute(query)
        return list(res.scalars().all()), total
