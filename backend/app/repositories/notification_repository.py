
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.notification import Notification


class NotificationRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_notification(self, notification: Notification) -> Notification:
        """Inserts a new notification record."""
        self.db.add(notification)
        await self.db.flush()
        return notification

    async def get_notification_by_id(self, notification_id: int) -> Notification | None:
        """Retrieves a notification by its ID."""
        query = select(Notification).where(Notification.id == notification_id)
        res = await self.db.execute(query)
        return res.scalar_one_or_none()

    async def list_user_notifications(
        self, 
        user_id: int, 
        limit: int = 10, 
        offset: int = 0
    ) -> tuple[list[Notification], int]:
        """Lists chronological notifications for a specific user ID."""
        query = select(Notification).where(Notification.user_id == user_id)

        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await self.db.execute(count_query)
        total = count_res.scalar_one_or_none() or 0

        # Paginated results
        query = query.order_by(Notification.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def mark_read(self, user_id: int, ids: list[int] | None = None) -> int:
        """Marks notifications as read. If list is omitted, marks all read for user."""
        query = update(Notification).where(Notification.user_id == user_id, Notification.is_read.is_(False)).values(is_read=True)
        if ids:
            query = query.where(Notification.id.in_(ids))
        res = await self.db.execute(query)
        await self.db.flush()
        return getattr(res, "rowcount", 0) or 0

    async def get_unread_count(self, user_id: int) -> int:
        """Returns total unread notification count for a user."""
        query = select(func.count()).select_from(Notification).where(
            Notification.user_id == user_id,
            Notification.is_read.is_(False)
        )
        res = await self.db.execute(query)
        return res.scalar_one_or_none() or 0

    async def get_existing_notification(
        self,
        user_id: int,
        title: str,
        reference_id: int | None = None,
        reference_type: str | None = None
    ) -> Notification | None:
        """Checks if a matching notification already exists for event deduplication."""
        conditions = [
            Notification.user_id == user_id,
            Notification.title == title
        ]
        if reference_id is not None:
            conditions.append(Notification.reference_id == reference_id)
        if reference_type is not None:
            conditions.append(Notification.reference_type == reference_type)

        query = select(Notification).where(*conditions).order_by(Notification.created_at.desc()).limit(1)
        res = await self.db.execute(query)
        return res.scalars().first()

    async def delete_notification(self, notification: Notification) -> None:
        """Physical deletion of notification record."""
        await self.db.delete(notification)
        await self.db.flush()
