import asyncio

from celery import Task

from app.core.logger import logger
from app.integrations.push.fcm_provider import push_provider
from celery_worker import celery_app


@celery_app.task(
    bind=True,
    name="app.tasks.notification_tasks.send_push_notification_task",
    max_retries=5,
    default_retry_delay=30
)
def send_push_notification_task(
    self: Task, 
    fcm_token: str, 
    title: str, 
    body: str, 
    notification_id: int
) -> str:
    """
    Asynchronously delivers a push notification via FCM provider.
    Runs the async provider call inside sync Celery worker frame using asyncio.run.
    Implements retry parameters with exponential backoffs.
    """
    async def run() -> bool:
        # Wrap push provider call
        return await push_provider.send_push_notification(
            fcm_token=fcm_token,
            title=title,
            body=body,
            data={"notification_id": str(notification_id)}
        )

    try:
        success = asyncio.run(run())
        if not success:
            raise RuntimeError("FCM push delivery returned status false.")
        return f"Successfully dispatched push notification ID {notification_id}."
    except Exception as exc:
        logger.error(
            "Celery push delivery task failed. Retrying...", 
            notification_id=notification_id, 
            attempt=self.request.retries,
            error=str(exc)
        )
        countdown = 30 * (2 ** self.request.retries)
        raise self.retry(exc=exc, countdown=countdown) from exc
