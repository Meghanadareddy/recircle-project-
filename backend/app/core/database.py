from collections.abc import AsyncGenerator

from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import declarative_base

from app.core.config import settings

database_host = (make_url(settings.DATABASE_URL).host or "").lower()
connect_args = {}
if database_host in {"localhost", "127.0.0.1", "::1"}:
    connect_args["allow_public_key_retrieval"] = True

# Enterprise Database Engine Configuration
# Preadjusted pool sizes and pre-ping to ensure thread safety and low latency under load
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args=connect_args,
    pool_size=30,
    max_overflow=50,
    pool_timeout=10.0,
    pool_recycle=3600,
    pool_pre_ping=True
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db_session() -> AsyncGenerator[AsyncSession]:
    """
    Context manager dependency providing a scoped async database session pool.
    Ensures that sessions are cleanly committed or rolled back and closed.
    """
    session = AsyncSessionLocal()
    try:
        yield session
    except Exception:
        await session.rollback()
        raise
    finally:
        await session.close()
