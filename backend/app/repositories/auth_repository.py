from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.email_otp import EmailOTP
from app.models.user import User


class AuthRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_user_by_email(self, email: str) -> User | None:
        """Retrieves an active user account matching the email address."""
        query = select(User).where(User.email == email, User.deleted_at.is_(None))
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def get_user_by_phone(self, phone: str | None) -> User | None:
        """Retrieves an active user account matching a non-empty phone number."""
        if not phone:
            return None
        query = select(User).where(User.phone == phone, User.deleted_at.is_(None))
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def get_user_by_id(self, user_id: int) -> User | None:
        """Retrieves an active user account by its primary key ID."""
        query = select(User).where(User.id == user_id, User.deleted_at.is_(None))
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def create_user(self, user: User) -> User:
        """Inserts a new user record into the database."""
        self.db.add(user)
        await self.db.flush()
        return user

    async def create_otp(self, otp: EmailOTP) -> EmailOTP:
        """Inserts a new verification OTP record."""
        self.db.add(otp)
        await self.db.flush()
        return otp

    async def get_active_otp(self, email: str, purpose: str | None = None) -> EmailOTP | None:
        """
        Retrieves the latest unused verification OTP code 
        matching the target email and optional verification purpose.
        """
        conditions = [
            EmailOTP.email == email,
            EmailOTP.is_used.is_(False),
            EmailOTP.expires_at > datetime.utcnow(),
        ]
        if purpose:
            conditions.append(EmailOTP.purpose == purpose)

        query = (
            select(EmailOTP)
            .where(*conditions)
            .order_by(EmailOTP.created_at.desc())
            .limit(1)
        )
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
