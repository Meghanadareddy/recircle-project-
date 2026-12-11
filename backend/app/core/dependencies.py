from collections.abc import AsyncGenerator

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.core.exceptions import CredentialsException, PermissionDeniedException
from app.core.security import verify_access_token
from app.models.user import User

# OAuth2 schema indicating token retrieval endpoint path
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")

async def get_db() -> AsyncGenerator[AsyncSession]:
    """Dependency injecting database session context."""
    async for session in get_db_session():
        yield session

async def get_current_user(
    token: str = Depends(oauth2_scheme), 
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Dependency authorizing requests via JWT token.
    Decodes the access token, verifies user existence and status, and returns the User object.
    """
    subject = verify_access_token(token)
    session_id = None
    if ":" in subject:
        user_id_str, session_id = subject.split(":", 1)
    else:
        user_id_str = subject

    try:
        user_id = int(user_id_str)
    except ValueError:
        raise CredentialsException(message="Invalid token claims.") from None

    if session_id:
        from app.core.session import SessionManager
        if not await SessionManager.is_session_valid(user_id, session_id):
            raise CredentialsException(message="Session has expired or been revoked.")

    # Retrieve user from the database
    query = select(User).where(User.id == user_id, User.deleted_at.is_(None))
    result = await db.execute(query)
    user = result.scalar_one_or_none()

    if not user:
        raise CredentialsException(message="User account no longer exists.")
    
    if not user.is_active:
        raise PermissionDeniedException(message="User account has been deactivated.")
        
    return user

async def get_optional_current_user(
    token: str | None = Depends(OAuth2PasswordBearer(tokenUrl="api/v1/auth/login", auto_error=False)), 
    db: AsyncSession = Depends(get_db)
) -> User | None:
    """Dependency optionally parsing current user if Bearer token is provided."""
    if not token:
        return None
    try:
        return await get_current_user(token, db)
    except Exception:
        return None

async def get_current_verified_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """Dependency asserting the current user is fully email-verified."""
    if not current_user.is_verified:
        raise PermissionDeniedException(message="User account email verification is required.")
    return current_user

class RoleChecker:
    """Dependency generating role-based permission verification checks."""
    def __init__(self, allowed_roles: list[str]):
        self.allowed_roles = allowed_roles

    def __call__(self, current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in self.allowed_roles:
            raise PermissionDeniedException(
                message=f"Access denied. Required roles: {', '.join(self.allowed_roles)}"
            )
        return current_user

async def require_factory_operator(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Allows factory/admin users OR users who own an active recycling factory hub
    after switching into Factory Operations Mode.
    """
    if current_user.role in ["factory", "admin"]:
        return current_user

    from app.models.factory import Factory
    res = await db.execute(
        select(Factory.id).where(Factory.user_id == current_user.id, Factory.deleted_at.is_(None)).limit(1)
    )
    if res.scalar_one_or_none() is not None:
        return current_user

    raise PermissionDeniedException(
        message="Access denied. Required roles: factory, admin"
    )

# Global role checks
require_admin = RoleChecker(["admin"])
require_factory = require_factory_operator
require_standard_user = RoleChecker(["user", "admin"])
