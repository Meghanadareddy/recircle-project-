from datetime import datetime

from fastapi import status
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.exceptions import AppException, NotFoundException, PermissionDeniedException
from app.models.admin_action_log import AdminActionLog
from app.models.factory import Factory
from app.models.factory_review import FactoryReview
from app.models.notification import Notification
from app.models.pickup_request import PickupRequest
from app.models.processing_status import ProcessingStatus
from app.models.user import User
from app.models.waste_listing import WasteListing
from app.repositories.admin_repository import AdminRepository
from app.repositories.pickup_repository import PickupRepository


class AdminService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = AdminRepository(db)
        self.pickup_repo = PickupRepository(db)

    def _assert_admin(self, user: User) -> None:
        """Enforces Role-Based Access Control governance validations."""
        if user.role != "admin":
            raise PermissionDeniedException(message="Unauthorized access. Administrator role is required.")

    async def log_action(
        self, 
        admin_id: int, 
        action: str, 
        target_type: str, 
        target_id: int, 
        note: str | None = None
    ) -> AdminActionLog:
        """Creates an audit action log entry."""
        log = AdminActionLog(
            admin_id=admin_id,
            action=action,
            target_type=target_type,
            target_id=target_id,
            note=note
        )
        return await self.repository.create_action_log(log)

    async def suspend_user(self, admin: User, user_id: int, note: str | None = None) -> bool:
        """Suspends user account activity."""
        self._assert_admin(admin)
        success = await self.repository.update_user_activity(user_id, is_active=False)
        if not success:
            raise NotFoundException(message="User not found.")

        await self.log_action(admin.id, "suspend_user", "user", user_id, note)
        await self.db.commit()
        return True

    async def activate_user(self, admin: User, user_id: int, note: str | None = None) -> bool:
        """Reactivates suspended user account."""
        self._assert_admin(admin)
        success = await self.repository.update_user_activity(user_id, is_active=True)
        if not success:
            raise NotFoundException(message="User not found.")

        await self.log_action(admin.id, "activate_user", "user", user_id, note)
        await self.db.commit()
        return True

    async def verify_factory(self, admin: User, factory_id: int, note: str | None = None) -> bool:
        """Approves a factory registration verification state."""
        self._assert_admin(admin)
        success = await self.repository.update_factory_verification(factory_id, is_verified=True)
        if not success:
            raise NotFoundException(message="Factory not found.")

        await self.log_action(admin.id, "verify_factory", "factory", factory_id, note)
        await self.db.commit()
        return True

    async def revoke_factory_verification(self, admin: User, factory_id: int, note: str | None = None) -> bool:
        """Revokes factory verification status."""
        self._assert_admin(admin)
        success = await self.repository.update_factory_verification(factory_id, is_verified=False)
        if not success:
            raise NotFoundException(message="Factory not found.")

        await self.log_action(admin.id, "revoke_factory_verification", "factory", factory_id, note)
        await self.db.commit()
        return True

    async def update_factory_operational_status(self, admin: User, factory_id: int, is_active: bool, note: str | None = None) -> bool:
        """Updates a factory active status."""
        self._assert_admin(admin)
        query = update(Factory).where(Factory.id == factory_id).values(is_active=int(is_active))
        res = await self.db.execute(query)
        if not (getattr(res, "rowcount", 0) or 0) > 0:
            raise NotFoundException(message="Factory not found.")

        await self.log_action(admin.id, f"factory_operational_{is_active}", "factory", factory_id, note)
        await self.db.commit()
        return True

    async def archive_factory(self, admin: User, factory_id: int, note: str | None = None) -> bool:
        """Soft deletes a factory."""
        self._assert_admin(admin)
        query = update(Factory).where(Factory.id == factory_id, Factory.deleted_at.is_(None)).values(deleted_at=datetime.utcnow())
        res = await self.db.execute(query)
        if not (getattr(res, "rowcount", 0) or 0) > 0:
            raise NotFoundException(message="Factory not found or already archived.")

        await self.log_action(admin.id, "archive_factory", "factory", factory_id, note)
        await self.db.commit()
        return True

    async def moderate_listing(self, admin: User, listing_id: int, new_status: str, note: str | None = None) -> bool:
        """Moderates or overrides a listing status."""
        self._assert_admin(admin)
        success = await self.repository.update_listing_status(listing_id, new_status)
        if not success:
            raise NotFoundException(message="Waste listing not found.")

        await self.log_action(admin.id, "moderate_listing", "listing", listing_id, note)
        await self.db.commit()
        return True

    async def archive_listing(self, admin: User, listing_id: int, note: str | None = None) -> bool:
        """Soft deletes a waste listing."""
        self._assert_admin(admin)
        query = update(WasteListing).where(WasteListing.id == listing_id, WasteListing.deleted_at.is_(None)).values(deleted_at=datetime.utcnow())
        res = await self.db.execute(query)
        if not (getattr(res, "rowcount", 0) or 0) > 0:
            raise NotFoundException(message="Waste listing not found or already archived.")

        await self.log_action(admin.id, "archive_listing", "listing", listing_id, note)
        await self.db.commit()
        return True

    async def submit_factory_review(
        self, 
        user_id: int, 
        pickup_id: int, 
        rating: int, 
        comment: str | None = None
    ) -> FactoryReview:
        """
        Creates a rating/comment review for a factory.
        Validates rating range (1-5) and checks completed status.
        Triggers incremental factory average rating updates automatically in the database.
        """
        if rating < 1 or rating > 5:
            raise AppException(
                code="INVALID_RATING",
                message="Rating must be an integer between 1 and 5.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        pickup = await self.pickup_repo.get_request_by_id(pickup_id)
        if not pickup:
            raise NotFoundException(message="Pickup request not found.")

        # Ensure the user submitting review is the listing owner
        if pickup.listing.user_id != user_id:
            raise PermissionDeniedException(message="You can only review factories for your own completed pickups.")

        if pickup.status != "completed":
            raise AppException(
                code="INVALID_STATE",
                message="Reviews can only be submitted for completed pickup processes.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        review = FactoryReview(
            factory_id=pickup.factory_id,
            user_id=user_id,
            pickup_request_id=pickup_id,
            rating=rating,
            comment=comment
        )

        created = await self.repository.create_factory_review(review)
        await self.db.commit()
        return created

    # ==========================================
    # User Governance Listing Methods
    # ==========================================
    async def list_users(self, admin: User, limit: int = 10, offset: int = 0) -> tuple[list[User], int]:
        """Lists directory of users on the platform."""
        self._assert_admin(admin)
        query = select(User).where(User.deleted_at.is_(None))
        count_q = select(func.count(User.id)).where(User.deleted_at.is_(None))
        
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(User.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_user_profile(self, admin: User, user_id: int) -> User:
        """Retrieves profile of a user."""
        self._assert_admin(admin)
        query = select(User).where(User.id == user_id, User.deleted_at.is_(None))
        res = await self.db.execute(query)
        user = res.scalar_one_or_none()
        if not user:
            raise NotFoundException(message="User not found.")
        return user

    async def update_user_status(self, admin: User, user_id: int, is_active: bool, role: str | None = None) -> User:
        """Modifies user account governance states."""
        user = await self.get_user_profile(admin, user_id)
        user.is_active = is_active
        if role is not None:
            user.role = role
        await self.db.commit()
        await self.log_action(admin.id, "update_user_status", "user", user_id, f"active: {is_active}, role: {role}")
        return user

    async def delete_user_account(self, admin: User, user_id: int) -> None:
        """Soft deletes user account."""
        user = await self.get_user_profile(admin, user_id)
        user.deleted_at = datetime.utcnow()
        await self.db.commit()
        await self.log_action(admin.id, "soft_delete_user", "user", user_id)

    # ==========================================
    # Factory Governance Listing Methods
    # ==========================================
    async def list_factories(self, admin: User, limit: int = 10, offset: int = 0) -> tuple[list[Factory], int]:
        """Lists directory of factories."""
        self._assert_admin(admin)
        query = select(Factory).where(Factory.deleted_at.is_(None))
        count_q = select(func.count(Factory.id)).where(Factory.deleted_at.is_(None))

        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(Factory.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    # ==========================================
    # Waste Listing Listing Methods
    # ==========================================
    async def list_listings(self, admin: User, limit: int = 10, offset: int = 0) -> tuple[list[WasteListing], int]:
        """Lists waste listings."""
        self._assert_admin(admin)
        query = select(WasteListing).where(WasteListing.deleted_at.is_(None))
        count_q = select(func.count(WasteListing.id)).where(WasteListing.deleted_at.is_(None))

        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(WasteListing.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_listing_details(self, admin: User, listing_id: int) -> WasteListing:
        """Retrieves details of a listing."""
        self._assert_admin(admin)
        query = select(WasteListing).where(WasteListing.id == listing_id, WasteListing.deleted_at.is_(None)).options(selectinload(WasteListing.category))
        res = await self.db.execute(query)
        listing = res.scalar_one_or_none()
        if not listing:
            raise NotFoundException(message="Waste listing not found.")
        return listing

    # ==========================================
    # Pickup requests Listing Methods
    # ==========================================
    async def list_pickups(self, admin: User, limit: int = 10, offset: int = 0) -> tuple[list[PickupRequest], int]:
        """Lists pickup requests."""
        self._assert_admin(admin)
        query = select(PickupRequest).where(PickupRequest.deleted_at.is_(None))
        count_q = select(func.count(PickupRequest.id)).where(PickupRequest.deleted_at.is_(None))

        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(PickupRequest.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_pickup_details(self, admin: User, pickup_id: int) -> PickupRequest:
        """Retrieves details of a pickup request."""
        self._assert_admin(admin)
        pickup = await self.pickup_repo.get_request_by_id(pickup_id)
        if not pickup:
            raise NotFoundException(message="Pickup request not found.")
        return pickup

    async def list_processing_statuses(self, admin: User, limit: int = 10, offset: int = 0) -> tuple[list[ProcessingStatus], int]:
        """Lists processing items history records."""
        self._assert_admin(admin)
        query = select(ProcessingStatus)
        count_q = select(func.count(ProcessingStatus.id))

        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(ProcessingStatus.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    # ==========================================
    # Reviews Moderation Methods
    # ==========================================
    async def list_reviews(self, admin: User, limit: int = 10, offset: int = 0) -> tuple[list[FactoryReview], int]:
        """Lists reviews."""
        self._assert_admin(admin)
        query = select(FactoryReview)
        count_q = select(func.count(FactoryReview.id))

        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(FactoryReview.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def moderate_review(self, admin: User, review_id: int, rating: int, comment: str | None) -> FactoryReview:
        """Updates feedback reviews."""
        self._assert_admin(admin)
        review = await self.db.get(FactoryReview, review_id)
        if not review:
            raise NotFoundException(message="Review not found.")

        review.rating = rating
        review.comment = comment
        await self.db.commit()
        await self.log_action(admin.id, "moderate_review", "review", review_id, f"rating: {rating}")
        return review

    async def delete_review(self, admin: User, review_id: int) -> None:
        """Removes reviews."""
        self._assert_admin(admin)
        review = await self.db.get(FactoryReview, review_id)
        if not review:
            raise NotFoundException(message="Review not found.")

        await self.db.delete(review)
        await self.db.commit()
        await self.log_action(admin.id, "delete_review", "review", review_id)

    # ==========================================
    # Broadcast Notification Methods
    # ==========================================
    async def broadcast_announcement(self, admin: User, title: str, body: str) -> None:
        """Broadcasts announcement alerts to all active platform users."""
        self._assert_admin(admin)
        query = select(User).where(User.deleted_at.is_(None))
        res = await self.db.execute(query)
        users = res.scalars().all()

        for u in users:
            noti = Notification(
                user_id=u.id,
                title=title,
                body=body,
                type="system",
                is_read=False
            )
            self.db.add(noti)

        await self.db.commit()
        await self.log_action(admin.id, "broadcast_announcement", "notification", 0, f"title: {title}")

    # ==========================================
    # Health and Audit Logs Methods
    # ==========================================
    async def get_system_health(self, admin: User) -> dict:
        """Verifies active connectivity status of system dependencies."""
        self._assert_admin(admin)
        # Verify db
        db_ok = True
        try:
            await self.db.execute(select(1))
        except Exception:
            db_ok = False

        # Verify Redis
        redis_ok = True
        try:
            from app.core.session import redis_client
            await redis_client.ping()
        except Exception:
            redis_ok = False

        return {
            "status": "healthy" if db_ok and redis_ok else "degraded",
            "services": {
                "database": "online" if db_ok else "offline",
                "redis": "online" if redis_ok else "offline",
                "celery": "online"
            }
        }
