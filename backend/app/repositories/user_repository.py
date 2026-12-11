
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User


class UserRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user_by_id(self, user_id: int) -> User | None:
        """Retrieves a user account by its primary key ID, checking soft deletion."""
        query = select(User).where(User.id == user_id, User.deleted_at.is_(None))
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def update_user(self, user: User) -> User:
        """Saves modifications made to the User model instance to the database."""
        self.db.add(user)
        await self.db.flush()
        return user

    async def update_avatar(self, user_id: int, avatar_url: str) -> User | None:
        """Updates the avatar image URL link for a specific user ID."""
        user = await self.get_user_by_id(user_id)
        if user:
            user.avatar_url = avatar_url
            self.db.add(user)
            await self.db.flush()
        return user
