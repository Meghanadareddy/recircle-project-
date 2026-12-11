# ruff: noqa: E402
import os
import sys
from unittest.mock import AsyncMock, MagicMock

# Isolate unit tests from any local development OTP bypass configured in .env
os.environ["DEV_BYPASS_OTP"] = ""

# Mock Redis globally for all tests
mock_redis = MagicMock()
mock_redis.set = AsyncMock(return_value=True)
mock_redis.get = AsyncMock(return_value=None)
mock_redis.exists = AsyncMock(return_value=1)
mock_redis.delete = AsyncMock(return_value=1)
mock_redis.keys = AsyncMock(return_value=[])
mock_redis.lpush = AsyncMock(return_value=True)
mock_redis.ltrim = AsyncMock(return_value=True)
mock_redis.lrange = AsyncMock(return_value=[])
mock_redis.incr = AsyncMock(return_value=1)
mock_redis.expire = AsyncMock(return_value=True)
mock_redis.ping = AsyncMock(return_value=True)
mock_redis.close = AsyncMock()

mock_redis_module = MagicMock()
mock_redis_module.Redis = MagicMock(from_url=lambda *a, **k: mock_redis)
sys.modules["redis"] = mock_redis_module
sys.modules["redis.asyncio"] = mock_redis_module


import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User


@pytest.fixture(scope="session")
def event_loop():
    """Create an instance of the default event loop for the session."""
    import asyncio
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
    yield loop
    loop.close()

@pytest_asyncio.fixture
async def mock_db_session() -> AsyncSession:
    """Fixture creating a mocked SQLAlchemy AsyncSession."""
    session = MagicMock(spec=AsyncSession)
    session.commit = AsyncMock()
    session.rollback = AsyncMock()
    session.flush = AsyncMock()
    session.close = AsyncMock()
    return session

@pytest.fixture
def test_user() -> User:
    """Fixture creating a template User model instance."""
    return User(
        id=1,
        name="John Doe",
        email="john.doe@example.com",
        phone="+1234567890",
        password_hash="$argon2id$v=19$m=65536,t=3,p=4$v2X5/QhCjX6d0W4... (hash)",
        role="user",
        is_verified=True,
        is_active=True
    )
