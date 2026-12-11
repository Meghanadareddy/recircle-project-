from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.reward_transaction import RewardTransaction


class RewardRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_transaction(self, tx: RewardTransaction) -> RewardTransaction:
        """Inserts an immutable reward ledger transaction."""
        self.db.add(tx)
        await self.db.flush()
        return tx

    async def get_transaction_by_id(self, tx_id: int) -> RewardTransaction | None:
        """Retrieves a single ledger transaction entry."""
        query = select(RewardTransaction).where(RewardTransaction.id == tx_id)
        res = await self.db.execute(query)
        return res.scalar_one_or_none()

    async def list_user_transactions(
        self, 
        user_id: int, 
        limit: int = 10, 
        offset: int = 0
    ) -> tuple[list[RewardTransaction], int]:
        """Lists transactions history for a specific user ID."""
        query = select(RewardTransaction).where(RewardTransaction.user_id == user_id)
        
        # Calculate count
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await self.db.execute(count_query)
        total = count_res.scalar_one_or_none() or 0

        # Fetch records
        query = query.order_by(RewardTransaction.created_at.desc()).offset(offset).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all()), total

    async def get_lifetime_points_earned(self, user_id: int) -> int:
        """Calculates total lifetime reward points accumulated by a user."""
        query = (
            select(func.sum(RewardTransaction.points))
            .where(
                RewardTransaction.user_id == user_id, 
                RewardTransaction.points > 0
            )
        )
        result = await self.db.execute(query)
        return result.scalar_one_or_none() or 0

    async def get_monthly_points_earned(self, user_id: int, month: int, year: int) -> int:
        """Calculates reward points accumulated by a user during a specific month/year."""
        query = (
            select(func.sum(RewardTransaction.points))
            .where(
                RewardTransaction.user_id == user_id,
                RewardTransaction.points > 0,
                func.month(RewardTransaction.created_at) == month,
                func.year(RewardTransaction.created_at) == year
            )
        )
        result = await self.db.execute(query)
        return result.scalar_one_or_none() or 0

    async def check_duplicate_credit(self, pickup_request_id: int) -> bool:
        """Verifies if reward points have already been credited for a pickup request (idempotency check)."""
        query = select(RewardTransaction).where(
            RewardTransaction.pickup_request_id == pickup_request_id,
            RewardTransaction.type == "credit"
        )
        res = await self.db.execute(query)
        return res.scalars().first() is not None
