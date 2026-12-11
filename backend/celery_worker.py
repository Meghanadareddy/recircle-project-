from celery import Celery
from celery.schedules import crontab

from app.core.config import settings

# Initialize Celery app instance
celery_app = Celery(
    "recircle_tasks",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks.reward_tasks", "app.tasks.maintenance_tasks"]
)

# Configure Celery execution parameters
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Kolkata",
    enable_utc=True,
    task_track_started=True,
    
    # Configure retry policies, broker timeouts
    broker_connection_retry_on_startup=True,
    result_expires=3600,  # Snapshot results cache expire in 1 hour
)

# Configure periodic scheduler (Celery Beat)
celery_app.conf.beat_schedule = {
    "clean-expired-otps-every-hour": {
        "task": "app.tasks.maintenance_tasks.clean_expired_otps",
        "schedule": crontab(minute=0, hour="*"), # Every hour
    },
    "database-integrity-check-daily": {
        "task": "app.tasks.maintenance_tasks.verify_rewards_integrity",
        "schedule": crontab(minute=0, hour=2), # Every night at 2:00 AM
    },
    "temporary-file-cleanup-weekly": {
        "task": "app.tasks.maintenance_tasks.cleanup_temp_files",
        "schedule": crontab(minute=0, hour=3, day_of_week=0), # Every Sunday at 3:00 AM
    }
}
