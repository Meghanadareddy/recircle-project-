import json
from datetime import datetime
from decimal import Decimal

from fastapi import status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.events import event_bus
from app.core.exceptions import AppException, NotFoundException, PermissionDeniedException
from app.models.admin_action_log import AdminActionLog
from app.models.pickup_request import PickupRequest
from app.models.reward_transaction import RewardTransaction
from app.models.user import User
from app.repositories.admin_repository import AdminRepository
from app.repositories.factory_repository import FactoryRepository
from app.repositories.pickup_repository import PickupRepository
from app.repositories.reward_repository import RewardRepository
from app.repositories.user_repository import UserRepository


class RewardService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = RewardRepository(db)
        self.pickup_repo = PickupRepository(db)
        self.user_repo = UserRepository(db)
        self.factory_repo = FactoryRepository(db)
        self.admin_repository = AdminRepository(db)

    async def calculate_and_credit_rewards(self, pickup_request_id: int) -> RewardTransaction:
        """
        Executes business calculations for points and crediting.
        Guarantees idempotency (rejects duplicate calculations).
        Atomically updates user points/wallet and writes to the ledger.
        """
        # Idempotency check: assert points haven't been credited yet
        if await self.repository.check_duplicate_credit(pickup_request_id):
            raise AppException(
                code="DUPLICATE_REWARD_CREDIT",
                message="Reward points have already been credited for this completed pickup.",
                status_code=status.HTTP_409_CONFLICT
            )

        # Retrieve completed pickup request
        req = await self.pickup_repo.get_request_by_id(pickup_request_id)
        if not req:
            raise NotFoundException(message="Pickup request not found.")

        if req.status != "completed":
            raise AppException(
                code="INVALID_STATE",
                message="Cannot calculate rewards unless the pickup status is completed.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Lock user record to ensure integrity
        query = select(User).where(User.id == req.listing.user_id, User.deleted_at.is_(None)).with_for_update()
        result = await self.db.execute(query)
        lister = result.scalar_one_or_none()
        if not lister:
            raise NotFoundException(message="Lister profile account not found.")

        # Compute point credits
        weight = req.actual_weight_kg or Decimal("0.00")
        rate = req.listing.category.reward_rate or Decimal("0.00")
        points_credited = int(weight * rate)

        # Update balances
        lister.reward_points += points_credited
        if req.offered_price is not None:
            lister.wallet_balance += req.offered_price

        # Record immutable ledger entry
        tx = RewardTransaction(
            user_id=lister.id,
            pickup_request_id=pickup_request_id,
            type="credit",
            points=points_credited,
            balance_after=lister.reward_points,
            amount=req.offered_price,
            description=f"Credited rewards for completed pickup ID {pickup_request_id}."
        )

        self.db.add(lister)
        created_tx = await self.repository.create_transaction(tx)
        await self.db.commit()

        # Notify recycler user of credited rewards (Events 11 & 12)
        try:
            from app.services.notification_service import NotificationService
            notif_service = NotificationService(self.db)
            amt_str = f" ₹{req.offered_price:.2f} has also been credited to your wallet." if (req.offered_price and req.offered_price > 0) else ""
            await notif_service.create_notification(
                user_id=lister.id,
                title="Reward Credited",
                body=f"You earned {points_credited} points from your recycling.{amt_str}",
                type="reward",
                reference_id=pickup_request_id,
                reference_type="pickup_request"
            )
        except Exception as ne:
            pass

        # Emit events
        await event_bus.publish("RewardCalculated", request_id=pickup_request_id, points=points_credited)
        await event_bus.publish("WalletCredited", user_id=lister.id, amount=req.offered_price)

        return created_tx

    async def get_reward_dashboard(self, user_id: int) -> dict:
        """Assembles dashboard analytics for points, cash, monthly totals, and active count."""
        lister = await self.user_repo.get_user_by_id(user_id)
        if not lister:
            raise NotFoundException(message="User account not found.")

        now = datetime.utcnow()
        lifetime = await self.repository.get_lifetime_points_earned(user_id)
        monthly = await self.repository.get_monthly_points_earned(user_id, now.month, now.year)

        # Fetch count of active/scheduled pickups lister is waiting for
        query = select(func.count(PickupRequest.id)).where(
            PickupRequest.user_id == user_id,
            PickupRequest.status.in_(["accepted", "scheduled", "in_transit"])
        )
        res = await self.db.execute(query)
        active_count = res.scalar_one_or_none() or 0

        # Completed pickups
        completed_q = select(func.count(PickupRequest.id)).where(
            PickupRequest.user_id == user_id,
            PickupRequest.status == "completed"
        )
        completed_res = await self.db.execute(completed_q)
        completed_count = completed_res.scalar() or 0

        # Leaderboard Rank
        rank_q = select(func.count(User.id)).where(User.reward_points > lister.reward_points, User.deleted_at.is_(None))
        rank_res = await self.db.execute(rank_q)
        rank = (rank_res.scalar() or 0) + 1

        # Tier
        tier = "Bronze"
        if lister.reward_points >= 5000:
            tier = "Gold"
        elif lister.reward_points >= 2000:
            tier = "Silver"

        # Recent Transactions
        txs, _ = await self.repository.list_user_transactions(user_id, limit=5, offset=0)
        recent_txs = [
            {
                "id": t.id,
                "type": t.type,
                "points": t.points,
                "amount": float(t.amount) if t.amount else None,
                "description": t.description,
                "created_at": t.created_at.isoformat()
            } for t in txs
        ]

        # Redemptions
        redemptions = [t for t in recent_txs if t["type"] == "redemption"]

        return {
            "reward_points": lister.reward_points,
            "wallet_balance": float(lister.wallet_balance),
            "lifetime_points_earned": lifetime,
            "total_rewards_earned": lifetime,
            "monthly_rewards": monthly,
            "completed_pickups": completed_count,
            "active_pickups_count": active_count,
            "current_tier": tier,
            "leaderboard_rank": rank,
            "recent_transactions": recent_txs,
            "redemption_history": redemptions
        }

    async def get_transaction_details(self, transaction_id: int, user_id: int) -> RewardTransaction:
        """Retrieves details of a specific transaction ID. Asserts ownership."""
        tx = await self.repository.get_transaction_by_id(transaction_id)
        if not tx:
            raise NotFoundException(message="Transaction not found.")
        if tx.user_id != user_id:
            raise PermissionDeniedException()
        return tx

    async def get_rewards_summary(self, user_id: int) -> dict:
        """Compiles lifetime rewards summary metrics (points, completion stats, etc)."""
        dashboard = await self.get_reward_dashboard(user_id)
        return {
            "lifetime_points_earned": dashboard["lifetime_points_earned"],
            "wallet_balance": dashboard["wallet_balance"],
            "completed_pickups": dashboard["completed_pickups"],
            "current_tier": dashboard["current_tier"]
        }

    async def get_redemptions_history(self, user_id: int, limit: int = 10, offset: int = 0) -> tuple[list[RewardTransaction], int]:
        """Retrieves user point redemptions history."""
        # Query user transactions with type = 'redemption'
        query = (
            select(RewardTransaction)
            .where(RewardTransaction.user_id == user_id, RewardTransaction.type == "redemption")
        )
        count_q = (
            select(func.count(RewardTransaction.id))
            .where(RewardTransaction.user_id == user_id, RewardTransaction.type == "redemption")
        )
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(RewardTransaction.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_redemption_details(self, redemption_id: int, user_id: int) -> RewardTransaction:
        """Retrieves details of a specific redemption. Asserts ownership and type."""
        tx = await self.repository.get_transaction_by_id(redemption_id)
        if not tx or tx.type != "redemption":
            raise NotFoundException(message="Redemption transaction not found.")
        if tx.user_id != user_id:
            raise PermissionDeniedException()
        return tx

    async def get_pending_approvals(self, factory_user: User, limit: int = 10, offset: int = 0) -> tuple[list[PickupRequest], int]:
        """Retrieves completed pickups for a factory center awaiting rewards approval release."""
        factory = await self.factory_repo.get_factory_by_user_id(factory_user.id)
        if not factory:
            raise NotFoundException(message="Factory profile not found.")

        # Pending approvals are pickup requests with status='completed'
        # BUT where no RewardTransaction exists with matching pickup_request_id
        subq = select(RewardTransaction.pickup_request_id).where(RewardTransaction.pickup_request_id.is_not(None))
        
        query = (
            select(PickupRequest)
            .where(
                PickupRequest.factory_id == factory.id,
                PickupRequest.status == "completed",
                PickupRequest.id.not_in(subq),
                PickupRequest.deleted_at.is_(None)
            )
        )
        count_q = (
            select(func.count(PickupRequest.id))
            .where(
                PickupRequest.factory_id == factory.id,
                PickupRequest.status == "completed",
                PickupRequest.id.not_in(subq),
                PickupRequest.deleted_at.is_(None)
            )
        )
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(PickupRequest.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_approved_approvals(self, factory_user: User, limit: int = 10, offset: int = 0) -> tuple[list[PickupRequest], int]:
        """Retrieves approved completed pickups for a factory center."""
        factory = await self.factory_repo.get_factory_by_user_id(factory_user.id)
        if not factory:
            raise NotFoundException(message="Factory profile not found.")

        # Approved approvals are pickup requests with status='completed' AND matching RewardTransaction exists
        subq = select(RewardTransaction.pickup_request_id).where(RewardTransaction.pickup_request_id.is_not(None))
        
        query = (
            select(PickupRequest)
            .where(
                PickupRequest.factory_id == factory.id,
                PickupRequest.status == "completed",
                PickupRequest.id.in_(subq),
                PickupRequest.deleted_at.is_(None)
            )
        )
        count_q = (
            select(func.count(PickupRequest.id))
            .where(
                PickupRequest.factory_id == factory.id,
                PickupRequest.status == "completed",
                PickupRequest.id.in_(subq),
                PickupRequest.deleted_at.is_(None)
            )
        )
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(PickupRequest.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def approve_rewards(self, pickup_request_id: int, factory_user: User) -> RewardTransaction:
        """Allows factory operator to confirm recycling process, triggering users credits release."""
        # Assert factory ownership
        req = await self.pickup_repo.get_request_by_id(pickup_request_id)
        if not req:
            raise NotFoundException(message="Pickup request not found.")

        factory = await self.factory_repo.get_factory_by_id(req.factory_id)
        if not factory or factory.user_id != factory_user.id:
            raise PermissionDeniedException(message="Unauthorized. You do not own the factory center approving this reward.")

        # Release rewards (calculate and credit)
        return await self.calculate_and_credit_rewards(pickup_request_id)

    async def get_ledger_history(self, limit: int = 10, offset: int = 0) -> tuple[list[RewardTransaction], int]:
        """Retrieves complete financial ledger history (Admin only)."""
        query = select(RewardTransaction)
        count_q = select(func.count(RewardTransaction.id))
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(RewardTransaction.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def reverse_transaction(self, transaction_id: int, admin_user: User) -> RewardTransaction:
        """Reverses an incorrect points or wallet balance transaction ledger entry (Admin only)."""
        # Fetch target transaction
        target_tx = await self.repository.get_transaction_by_id(transaction_id)
        if not target_tx:
            raise NotFoundException(message="Ledger transaction not found.")

        if target_tx.type == "reversal":
            raise AppException(code="REVERSAL_FORBIDDEN", message="Cannot reverse an already reversed transaction.", status_code=400)

        # Lock user balance and reverse
        query = select(User).where(User.id == target_tx.user_id, User.deleted_at.is_(None)).with_for_update()
        res = await self.db.execute(query)
        user = res.scalar_one_or_none()
        if not user:
            raise NotFoundException(message="User account associated with transaction not found.")

        # Perform reverse calculations
        reversed_pts = -target_tx.points
        reversed_amt = -target_tx.amount if target_tx.amount is not None else None

        user.reward_points += reversed_pts
        if reversed_amt is not None:
            user.wallet_balance += reversed_amt

        # Construct reversal ledger transaction
        reversal_tx = RewardTransaction(
            user_id=user.id,
            pickup_request_id=target_tx.pickup_request_id,
            type="reversal",
            points=reversed_pts,
            balance_after=user.reward_points,
            amount=reversed_amt,
            description=f"Reversed transaction ledger ID #{transaction_id}."
        )

        self.db.add(user)
        created_reversal = await self.repository.create_transaction(reversal_tx)

        # Log administrative audit log
        log = AdminActionLog(
            admin_id=admin_user.id,
            action="Transaction Reversed",
            target_type="transaction",
            target_id=transaction_id,
            note=json.dumps({"reversed_tx_id": transaction_id, "user_id": user.id})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()

        return created_reversal

    async def get_financial_audit(self, limit: int = 10, offset: int = 0) -> tuple[list[AdminActionLog], int]:
        """Retrieves financial audit history logs (Admin only)."""
        query = select(AdminActionLog).where(AdminActionLog.action.in_([
            "Transaction Reversed",
            "Manual Adjustment",
            "Reward Approved",
            "Wallet Credited",
            "Reward Redeemed"
        ]))
        
        count_q = select(func.count(AdminActionLog.id)).where(AdminActionLog.action.in_([
            "Transaction Reversed",
            "Manual Adjustment",
            "Reward Approved",
            "Wallet Credited",
            "Reward Redeemed"
        ]))
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(AdminActionLog.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_rewards_analytics(self) -> dict:
        """Retrieves analytics summary (totals points, cashback volume) (Admin only)."""
        # Sum of credit points
        points_q = select(func.sum(RewardTransaction.points)).where(RewardTransaction.points > 0)
        points_res = await self.db.execute(points_q)
        total_points_earned = points_res.scalar() or 0

        # Sum of debited points (redemption)
        redeem_q = select(func.sum(RewardTransaction.points)).where(RewardTransaction.points < 0)
        redeem_res = await self.db.execute(redeem_q)
        total_points_redeemed = abs(redeem_res.scalar() or 0)

        # Sum of payout cash amount
        cash_q = select(func.sum(RewardTransaction.amount)).where(RewardTransaction.type == "redemption")
        cash_res = await self.db.execute(cash_q)
        total_cash_paid = cash_res.scalar() or 0.00

        return {
            "total_points_credited": int(total_points_earned),
            "total_points_redeemed": int(total_points_redeemed),
            "total_cashback_payout_inr": float(total_cash_paid)
        }
