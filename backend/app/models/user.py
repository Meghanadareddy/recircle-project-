from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, ClassVar

if TYPE_CHECKING:
    from app.models.email_otp import EmailOTP

from sqlalchemy import (
    DECIMAL,
    BigInteger,
    Boolean,
    DateTime,
    Enum,
    FetchedValue,
    Integer,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(20), default=None, nullable=True)
    address: Mapped[str | None] = mapped_column(String(512), default=None, nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(
        Enum("user", "factory", "admin", name="user_roles"), 
        default="user", 
        nullable=False
    )
    avatar_url: Mapped[str | None] = mapped_column(String(512), default=None, nullable=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    fcm_token: Mapped[str | None] = mapped_column(String(512), default=None, nullable=True)
    latitude: Mapped[Decimal | None] = mapped_column(DECIMAL(10, 7), default=None, nullable=True)
    longitude: Mapped[Decimal | None] = mapped_column(DECIMAL(10, 7), default=None, nullable=True)
    reward_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    wallet_balance: Mapped[Decimal] = mapped_column(DECIMAL(10, 2), default=Decimal("0.00"), nullable=False)

    # Concurrency and Auditing
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, 
        default=datetime.utcnow, 
        onupdate=datetime.utcnow, 
        nullable=False
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime, default=None, nullable=True)

    # Relationships
    otp_tokens: Mapped[list["EmailOTP"]] = relationship("EmailOTP", back_populates="user", cascade="all, delete-orphan")

    @property
    def full_name(self) -> str:
        return self.name
