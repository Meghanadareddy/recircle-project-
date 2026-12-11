import json
from datetime import datetime
from decimal import Decimal

from fastapi import UploadFile
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.cloudinary import cloudinary_service
from app.core.exceptions import CredentialsException, NotFoundException
from app.core.session import SessionManager, redis_client
from app.models.notification import Notification
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.models.waste_listing import WasteListing
from app.repositories.user_repository import UserRepository
from app.schemas.user import PasswordChangeRequest, UserProfileUpdate


class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = UserRepository(db)

    async def get_profile(self, user_id: int) -> User:
        """Retrieves details of the target user profile. Raises exception if not found."""
        user = await self.repository.get_user_by_id(user_id)
        if not user:
            raise NotFoundException(message="User profile not found.")
        return user

    async def update_profile(self, user_id: int, payload: UserProfileUpdate) -> User:
        """Updates user profile details (name/phone/address/lat/long)."""
        user = await self.get_profile(user_id)
        
        if payload.name is not None:
            user.name = payload.name
        if payload.phone is not None:
            user.phone = payload.phone
        if payload.address is not None:
            user.address = payload.address
        if payload.latitude is not None:
            user.latitude = payload.latitude
        if payload.longitude is not None:
            user.longitude = payload.longitude
            
        updated_user = await self.repository.update_user(user)
        await self.db.commit()
        return updated_user

    async def upload_avatar(self, user_id: int, file: UploadFile) -> str:
        """
        Uploads avatar image to Cloudinary and saves secure URL in database user record.
        Deletes old avatar from Cloudinary if it exists to release resources.
        """
        user = await self.get_profile(user_id)
        
        # Keep old avatar URL for cleanup
        old_avatar_url = user.avatar_url

        # Upload new image
        new_avatar_url = await cloudinary_service.upload_image(file, folder="avatars")
        
        # Save link to database
        user.avatar_url = new_avatar_url
        await self.repository.update_user(user)
        await self.db.commit()

        # Delete old avatar from Cloudinary
        if old_avatar_url:
            try:
                await cloudinary_service.delete_image(old_avatar_url)
            except Exception:
                pass

        return new_avatar_url

    async def remove_avatar(self, user_id: int) -> None:
        """Removes the user avatar and deletes the asset from Cloudinary."""
        user = await self.get_profile(user_id)
        old_avatar_url = user.avatar_url

        user.avatar_url = None
        await self.repository.update_user(user)
        await self.db.commit()

        if old_avatar_url:
            try:
                await cloudinary_service.delete_image(old_avatar_url)
            except Exception:
                pass

    async def soft_delete_user(self, user_id: int) -> None:
        """Applies soft deletion timestamp to user record and invalidates active sessions."""
        user = await self.get_profile(user_id)
        user.deleted_at = datetime.utcnow()
        await self.repository.update_user(user)
        
        # Force terminate active sessions
        await SessionManager.revoke_all_sessions(user_id)
        await self.db.commit()

    async def deactivate_user(self, user_id: int) -> None:
        """Temporarily deactivates user profile activities and terminates sessions."""
        user = await self.get_profile(user_id)
        user.is_active = False
        await self.repository.update_user(user)
        
        await SessionManager.revoke_all_sessions(user_id)
        await self.db.commit()

    async def reactivate_user(self, user_id: int) -> None:
        """Reactivates a temporarily deactivated user profile account."""
        user = await self.repository.get_user_by_id(user_id)
        if not user:
            # Fetch even if inactive
            query = select(User).where(User.id == user_id, User.deleted_at.is_(None))
            res = await self.db.execute(query)
            user = res.scalar_one_or_none()

        if not user:
            raise NotFoundException(message="User account not found.")

        user.is_active = True
        await self.repository.update_user(user)
        await self.db.commit()

    async def get_user_dashboard(self, user_id: int) -> dict:
        """Aggregates user-level metrics, active list logs, recent notifications."""
        # Listings counts & completed weights
        list_query = select(
            func.count(WasteListing.id),
            func.sum(case((WasteListing.status == "active", 1), else_=0)),
            func.sum(case((WasteListing.status == "completed", WasteListing.quantity_kg), else_=0.0))
        ).where(WasteListing.user_id == user_id, WasteListing.deleted_at.is_(None))
        res_list = await self.db.execute(list_query)
        total_list, active_list, completed_listings_weight = res_list.tuples().one()

        # Pickups counts & verification weights
        pickup_query = select(
            func.sum(case((PickupRequest.status == "completed", 1), else_=0)),
            func.sum(case((PickupRequest.status.in_(["accepted", "scheduled", "in_transit"]), 1), else_=0)),
            func.sum(case((PickupRequest.status == "completed", func.coalesce(PickupRequest.actual_weight_kg, 0.00)), else_=0.00))
        ).where(PickupRequest.user_id == user_id)
        res_pickup = await self.db.execute(pickup_query)
        completed_pickups, pending_pickups, pickup_weight = res_pickup.tuples().one()

        # Recent notifications
        notif_query = select(Notification).where(
            Notification.user_id == user_id
        ).order_by(Notification.created_at.desc()).limit(5)
        res_notif = await self.db.execute(notif_query)
        notifs = res_notif.scalars().all()

        user = await self.get_profile(user_id)

        w_pickup = float(pickup_weight or 0.0)
        w_list = float(completed_listings_weight or 0.0)
        total_weight_float = round(max(w_pickup, w_list), 2)

        return {
            "total_listings": total_list or 0,
            "active_listings": int(active_list or 0),
            "completed_pickups": int(completed_pickups or 0),
            "pending_pickups": int(pending_pickups or 0),
            "reward_points": user.reward_points or 0,
            "wallet_balance": float(user.wallet_balance or 0.0),
            "environmental_impact": {
                "total_weight_recycled_kg": total_weight_float,
                "carbon_offset_saved_kg": round(total_weight_float * 2.5, 2),
                "co2_saved_kg": round(total_weight_float * 2.5, 2),
                "trees_saved": round(total_weight_float * 0.05, 2),
                "plastic_recycled_kg": round(total_weight_float * 0.6, 2)
            },
            "recent_notifications": [
                {
                    "id": item.id,
                    "title": item.title,
                    "body": item.body,
                    "type": item.type,
                    "is_read": item.is_read,
                    "created_at": item.created_at.isoformat()
                } for item in notifs
            ]
        }

    async def get_user_activity(self, user_id: int) -> list[dict]:
        """Gathers recent log updates of notifications and transaction events."""
        notif_query = select(Notification).where(
            Notification.user_id == user_id
        ).order_by(Notification.created_at.desc()).limit(10)
        res_notif = await self.db.execute(notif_query)
        notifs = res_notif.scalars().all()
        
        activities = []
        for n in notifs:
            activities.append({
                "type": "notification",
                "title": n.title,
                "body": n.body,
                "timestamp": n.created_at.isoformat()
            })
            
        activities.sort(key=lambda x: x["timestamp"], reverse=True)
        return activities

    async def get_preferences(self, user_id: int) -> dict:
        """Retrieves notification preferences stored inside Redis cache."""
        redis_key = f"preferences:{user_id}"
        data = await redis_client.get(redis_key)
        if data:
            return json.loads(data)
            
        # Defaults
        defaults = {
            "push_notifications": True,
            "email_notifications": True,
            "marketing_notifications": False,
            "language": "en",
            "theme": "dark",
            "privacy_settings": {"public_profile": True}
        }
        await redis_client.set(redis_key, json.dumps(defaults))
        return defaults

    async def update_preferences(self, user_id: int, payload: dict) -> dict:
        """Overwrites or updates user notification preferences in Redis."""
        current = await self.get_preferences(user_id)
        current.update(payload)
        
        redis_key = f"preferences:{user_id}"
        await redis_client.set(redis_key, json.dumps(current))
        return current

    async def get_wallet_balance(self, user_id: int) -> Decimal:
        """Returns the current wallet balance."""
        user = await self.get_profile(user_id)
        return user.wallet_balance

    async def get_reward_points(self, user_id: int) -> int:
        """Returns the current accumulated reward points balance."""
        user = await self.get_profile(user_id)
        return user.reward_points

    async def change_password(self, user_id: int, payload: PasswordChangeRequest) -> None:
        """Updates password after validating current hashed credential."""
        user = await self.get_profile(user_id)
        from app.core.security import hash_password, verify_password
        if not verify_password(payload.old_password, user.password_hash):
            raise CredentialsException(message="Current password verification failed.")
        user.password_hash = hash_password(payload.new_password)
        await self.repository.update_user(user)
        await SessionManager.revoke_all_sessions(user_id)
        await self.db.commit()
