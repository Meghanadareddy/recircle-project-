import json
from decimal import Decimal

from fastapi import status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.events import event_bus
from app.core.exceptions import AppException, NotFoundException
from app.models.admin_action_log import AdminActionLog
from app.models.reward_transaction import RewardTransaction
from app.models.user import User
from app.repositories.admin_repository import AdminRepository
from app.repositories.reward_repository import RewardRepository
from app.repositories.user_repository import UserRepository
from app.schemas.reward import RedemptionRequest


class WalletService:
    # Redemption rule configuration: e.g. 10 points = 1 INR
    POINTS_CONVERSION_RATE = 10 

    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = RewardRepository(db)
        self.user_repo = UserRepository(db)
        self.admin_repository = AdminRepository(db)

    async def redeem_points(self, user_id: int, payload: RedemptionRequest) -> RewardTransaction:
        """
        Redeems reward points for wallet cash credit.
        Utilizes row-level locking (select for update) to prevent concurrent double redemptions.
        Creates an immutable ledger transaction log.
        """
        # Execute Row-Level Lock query to prevent race conditions
        query = select(User).where(User.id == user_id, User.deleted_at.is_(None)).with_for_update()
        result = await self.db.execute(query)
        user = result.scalar_one_or_none()

        if not user:
            raise NotFoundException(message="User account not found.")

        # Assert sufficient balance
        if user.reward_points < payload.points:
            raise AppException(
                code="INSUFFICIENT_POINTS",
                message=f"Insufficient points. Available balance: {user.reward_points} points.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Convert points to cash payout
        cash_value = Decimal(str(payload.points / self.POINTS_CONVERSION_RATE))

        # Adjust balances
        user.reward_points -= payload.points
        user.wallet_balance += cash_value

        # Construct ledger entry
        tx = RewardTransaction(
            user_id=user_id,
            type="redemption",
            points=-payload.points,
            balance_after=user.reward_points,
            amount=cash_value,
            description=f"Redeemed {payload.points} points for cash payout."
        )

        self.db.add(user)
        created_tx = await self.repository.create_transaction(tx)
        await self.db.commit()

        # Trigger event hooks
        await event_bus.publish(
            "RewardRedeemed", 
            user_id=user_id, 
            points=payload.points, 
            amount=cash_value
        )
        return created_tx

    async def apply_adjustment(
        self, 
        admin_user: User,
        user_id: int, 
        points: int, 
        amount: Decimal | None, 
        description: str,
        tx_type: str = "adjustment"
    ) -> RewardTransaction:
        """Performs administrative ledger credits/debits adjustings and records immutable audit log."""
        query = select(User).where(User.id == user_id, User.deleted_at.is_(None)).with_for_update()
        res = await self.db.execute(query)
        user = res.scalar_one_or_none()

        if not user:
            raise NotFoundException(message="User account not found.")

        user.reward_points += points
        if amount is not None:
            user.wallet_balance += amount

        tx = RewardTransaction(
            user_id=user_id,
            type=tx_type, # bonus, debit, credit
            points=points,
            balance_after=user.reward_points,
            amount=amount,
            description=description
        )

        self.db.add(user)
        created_tx = await self.repository.create_transaction(tx)

        # Audit administrative log
        log = AdminActionLog(
            admin_id=admin_user.id,
            action="Manual Adjustment",
            target_type="user",
            target_id=user_id,
            note=json.dumps({"points": points, "amount": float(amount) if amount is not None else None, "description": description})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        return created_tx
