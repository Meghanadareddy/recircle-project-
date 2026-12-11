import json
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.events import event_bus
from app.core.exceptions import NotFoundException, PermissionDeniedException
from app.core.logger import logger
from app.core.session import redis_client
from app.models.notification import Notification
from app.models.user import User
from app.repositories.notification_repository import NotificationRepository
from app.repositories.user_repository import UserRepository
from app.schemas.notification import (
    DeviceRegisterPayload,
    NotificationPreferencesUpdate,
)


class NotificationService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = NotificationRepository(db)
        self.user_repo = UserRepository(db)

    async def create_notification(
        self, 
        user_id: int, 
        title: str, 
        body: str, 
        type: str, 
        reference_id: int | None = None,
        reference_type: str | None = None,
        deduplicate: bool = True
    ) -> Notification:
        """
        Creates and persists a notification in the database.
        Includes event deduplication protection and queues push notification tasks.
        """
        if deduplicate:
            existing = await self.repository.get_existing_notification(
                user_id=user_id,
                title=title,
                reference_id=reference_id,
                reference_type=reference_type
            )
            if existing:
                logger.info("Notification event deduplicated", user_id=user_id, title=title, reference_id=reference_id)
                return existing

        notification = Notification(
            user_id=user_id,
            title=title,
            body=body,
            type=type,
            reference_id=reference_id,
            reference_type=reference_type,
            is_read=False
        )
        
        created = await self.repository.create_notification(notification)
        await self.db.commit()

        # Check if user is online in the WebSocket gateway notifications channel
        try:
            from app.websockets.connection_manager import ws_manager
            room = f"notifications_{user_id}"
            is_online = room in ws_manager.active_rooms

            if is_online:
                await ws_manager.broadcast_to_room(
                    room,
                    {
                        "event": "NotificationCreated",
                        "id": created.id,
                        "title": title,
                        "body": body,
                        "type": type,
                        "created_at": created.created_at.isoformat() if created.created_at else datetime.utcnow().isoformat()
                    }
                )
                logger.info("Notification delivered via real-time WebSocket connection", user_id=user_id)
            else:
                # Fetch recipient FCM device token to dispatch push notification
                recipient = await self.user_repo.get_user_by_id(user_id)
                if recipient and recipient.fcm_token:
                    try:
                        from app.tasks.notification_tasks import send_push_notification_task
                        send_push_notification_task.delay(
                            fcm_token=recipient.fcm_token,
                            title=title,
                            body=body,
                            notification_id=created.id
                        )
                    except Exception as e:
                        logger.error("Failed to enqueue push notification Celery task", error=str(e))
        except Exception as err:
            logger.error("Non-blocking error during push/WS dispatch", error=str(err))

        logger.info("Notification persisted and routed", id=created.id, user_id=user_id)
        return created

    async def get_unread_count(self, user_id: int) -> int:
        """Retrieves count of unread notifications for a user."""
        return await self.repository.get_unread_count(user_id)

    async def get_notification_details(self, notification_id: int, user_id: int) -> Notification:
        """Retrieves specific notification details. Enforces ownership check."""
        notification = await self.repository.get_notification_by_id(notification_id)
        if not notification:
            raise NotFoundException(message="Notification not found.")
        if notification.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this notification.")
        return notification

    async def mark_notifications_read(self, user_id: int, ids: list[int] | None = None) -> int:
        """Marks list of notifications read. If list is empty, marks all read."""
        count = await self.repository.mark_read(user_id, ids)
        await self.db.commit()
        return count

    async def delete_notification(self, user_id: int, notification_id: int) -> None:
        """Deletes a specific notification. Asserts ownership checks."""
        notification = await self.repository.get_notification_by_id(notification_id)
        if not notification:
            raise NotFoundException(message="Notification not found.")

        if notification.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this notification.")

        await self.repository.delete_notification(notification)
        await self.db.commit()

    async def clear_all_notifications(self, user_id: int) -> None:
        """Soft deletes/clears all notifications for a user."""
        # Retrieve all notifications for user
        query = select(Notification).where(Notification.user_id == user_id)
        res = await self.db.execute(query)
        items = res.scalars().all()
        for item in items:
            await self.repository.delete_notification(item)
        await self.db.commit()

    # ==========================================
    # Redis Device Registrations Methods
    # ==========================================
    async def register_device(self, user_id: int, payload: DeviceRegisterPayload) -> dict:
        """Registers a push token device in Redis cache memory."""
        device_key = f"user_devices:{user_id}:{payload.device_id}"
        device_data = {
            "device_id": payload.device_id,
            "platform": payload.platform,
            "device_name": payload.device_name,
            "fcm_token": payload.fcm_token,
            "last_active": datetime.utcnow().isoformat(),
            "app_version": payload.app_version
        }
        await redis_client.set(device_key, json.dumps(device_data), ex=2592000) # Expire in 30 days
        await redis_client.sadd(f"user_device_ids:{user_id}", payload.device_id)

        # Sync latest fcm_token back to User table for Celery tasks compatibility
        query = select(User).where(User.id == user_id, User.deleted_at.is_(None))
        res = await self.db.execute(query)
        user = res.scalar_one_or_none()
        if user:
            user.fcm_token = payload.fcm_token
            self.db.add(user)
            await self.db.commit()

        return device_data

    async def remove_device(self, user_id: int, device_id: str) -> None:
        """Removes a registered push device from Redis cache."""
        device_key = f"user_devices:{user_id}:{device_id}"
        await redis_client.delete(device_key)
        await redis_client.srem(f"user_device_ids:{user_id}", device_id)

    async def get_registered_devices(self, user_id: int) -> list[dict]:
        """Retrieves list of active device sessions logged in Redis."""
        device_ids = await redis_client.smembers(f"user_device_ids:{user_id}")
        devices = []
        for did_bytes in device_ids:
            did = did_bytes.decode() if isinstance(did_bytes, bytes) else did_bytes
            device_key = f"user_devices:{user_id}:{did}"
            val = await redis_client.get(device_key)
            if val:
                devices.append(json.loads(val))
        return devices

    # ==========================================
    # Redis Notification Preferences Methods
    # ==========================================
    async def get_preferences(self, user_id: int) -> dict:
        """Retrieves notification preferences from Redis cache."""
        key = f"user_notification_pref:{user_id}"
        val = await redis_client.get(key)
        if val:
            return json.loads(val)
        return {
            "push_notifications": True,
            "email_notifications": True,
            "reward_alerts": True,
            "pickup_updates": True,
            "promotional_messages": False,
            "system_announcements": True
        }

    async def update_preferences(self, user_id: int, payload: NotificationPreferencesUpdate) -> dict:
        """Updates notification preferences inside Redis cache."""
        key = f"user_notification_pref:{user_id}"
        data = payload.model_dump()
        await redis_client.set(key, json.dumps(data), ex=31536000) # 1 year retention
        return data


# ==========================================
# Decoupled Event Listeners Configuration
# ==========================================
async def handle_reward_credited_event(user_id: int, amount: float) -> None:
    # Resolve database session on-demand to log notifications asynchronously
    from app.core.database import get_db_session
    async for db in get_db_session():
        service = NotificationService(db)
        await service.create_notification(
            user_id=user_id,
            title="Wallet Payout Credited!",
            body=f"Your wallet balance has been credited with a cash payout of INR {amount:.2f}.",
            type="reward"
        )

async def handle_reward_redeemed_event(user_id: int, points: int, amount: float) -> None:
    from app.core.database import get_db_session
    async for db in get_db_session():
        service = NotificationService(db)
        await service.create_notification(
            user_id=user_id,
            title="Redemption Confirmed!",
            body=f"Successfully redeemed {points} points for INR {amount:.2f} credited to your wallet balance.",
            type="reward"
        )

# Register listeners to global event bus
event_bus.subscribe("WalletCredited", handle_reward_credited_event)
event_bus.subscribe("RewardRedeemed", handle_reward_redeemed_event)
