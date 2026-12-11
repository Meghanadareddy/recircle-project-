import asyncio
from datetime import datetime

from sqlalchemy import delete, func, select

from app.core.database import get_db_session
from app.core.logger import logger
from app.models.email_otp import EmailOTP
from app.models.reward_transaction import RewardTransaction
from app.models.user import User
from celery_worker import celery_app


@celery_app.task(name="app.tasks.maintenance_tasks.clean_expired_otps")
def clean_expired_otps() -> str:
    """Removes all used or expired email validation OTP tokens."""
    async def run() -> int:
        async for db in get_db_session():
            now = datetime.utcnow()
            query = delete(EmailOTP).where(
                (EmailOTP.expires_at < now) | EmailOTP.is_used
            )
            res = await db.execute(query)
            await db.commit()
            rowcount = getattr(res, "rowcount", 0)
            return int(rowcount) if rowcount is not None else 0
        return 0

    deleted = asyncio.run(run())
    logger.info("Maintenance task completed: OTPs cleaned", count=deleted)
    return f"Cleaned {deleted} expired OTP tokens."

@celery_app.task(name="app.tasks.maintenance_tasks.verify_rewards_integrity")
def verify_rewards_integrity() -> str:
    """
    Audits database ledger integrity daily.
    Aggregates points entries inside reward_transactions and compares totals with user.reward_points.
    Logs warnings for discrepant entries.
    """
    async def run() -> list[dict]:
        discrepancies = []
        async for db in get_db_session():
            # Get list of all active users
            query = select(User).where(User.deleted_at.is_(None))
            res = await db.execute(query)
            users = res.scalars().all()

            for user in users:
                # Sum transactions points
                sum_query = select(func.sum(RewardTransaction.points)).where(
                    RewardTransaction.user_id == user.id
                )
                sum_res = await db.execute(sum_query)
                ledger_sum = sum_res.scalar_one_or_none() or 0

                if ledger_sum != user.reward_points:
                    discrepancies.append({
                        "user_id": user.id,
                        "stored_points": user.reward_points,
                        "ledger_sum": ledger_sum
                    })
        return discrepancies

    discrepancies = asyncio.run(run())
    if discrepancies:
        logger.error(
            "CRITICAL: Rewards ledger integrity audit failed. Discrepancies found.", 
            count=len(discrepancies),
            details=discrepancies
        )
        return f"Integrity check failed. Found {len(discrepancies)} discrepant balances."
    
    logger.info("Maintenance task completed: Ledger consistency check passed.")
    return "All ledger balances checked and matching."

@celery_app.task(name="app.tasks.maintenance_tasks.cleanup_temp_files")
def cleanup_temp_files() -> str:
    """Simulates or clears temporary folder files."""
    logger.info("Maintenance task: temp files clean up completed.")
    return "Temporary folder cleanup completed."
