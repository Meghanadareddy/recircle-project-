import asyncio

from celery import Task

from app.core.database import get_db_session
from app.core.logger import logger
from app.services.reward_service import RewardService
from celery_worker import celery_app


@celery_app.task(
    bind=True,
    name="app.tasks.reward_tasks.calculate_rewards_task",
    max_retries=5,
    default_retry_delay=60
)
def calculate_rewards_task(self: Task, pickup_request_id: int) -> str:
    """
    Asynchronously computes points and credits wallet balances for completed pickups.
    Uses asyncio.run to execute async DB calls inside sync worker execution frames.
    Implements idempotent validation and exponential retry backoff.
    """
    async def run() -> None:
        async for db in get_db_session():
            service = RewardService(db)
            await service.calculate_and_credit_rewards(pickup_request_id)

    try:
        # Run async block inside the sync Celery worker thread
        asyncio.run(run())
        return f"Successfully processed rewards calculation for pickup ID {pickup_request_id}."
    except Exception as exc:
        # Capture duplicate credit exception so worker doesn't retry unnecessarily
        if getattr(exc, "code", None) == "DUPLICATE_REWARD_CREDIT":
            logger.warn("Idempotent check bypassed calculation retry", request_id=pickup_request_id)
            return "Rewards calculation bypassed due to double-credit check."
            
        logger.error("Celery rewards calculation task failed. Retrying...", request_id=pickup_request_id, attempt=self.request.retries)
        # Exponential backoff retry: 60s, 120s, 240s, 480s, etc.
        countdown = 60 * (2 ** self.request.retries)
        raise self.retry(exc=exc, countdown=countdown) from exc
