from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, ClassVar

from sqlalchemy import DECIMAL, JSON, BigInteger, Boolean, Column, DateTime, ForeignKey, Integer, String, Table
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.driver import Driver
    from app.models.user import User
    from app.models.waste_category import WasteCategory

# Junction table for normalized category mappings
factory_waste_categories = Table(
    "factory_waste_categories",
    Base.metadata,
    Column(
        "factory_id", 
        BigInteger, 
        ForeignKey("factories.id", ondelete="CASCADE"), 
        primary_key=True, 
        nullable=False
    ),
    Column(
        "category_id", 
        Integer, 
        ForeignKey("waste_categories.id", ondelete="CASCADE"), 
        primary_key=True, 
        nullable=False
    )
)

class Factory(Base):
    __tablename__ = "factories"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(String, nullable=True)
    logo_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    address: Mapped[str] = mapped_column(String, nullable=False)
    latitude: Mapped[Decimal] = mapped_column(DECIMAL(10, 7), nullable=False)
    longitude: Mapped[Decimal] = mapped_column(DECIMAL(10, 7), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    pincode: Mapped[str] = mapped_column(String(10), nullable=False)
    contact_email: Mapped[str] = mapped_column(String(255), nullable=False)
    contact_phone: Mapped[str] = mapped_column(String(15), nullable=False)
    operating_hours: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False) # e.g. {"mon": "09:00-18:00"}
    rating: Mapped[Decimal] = mapped_column(DECIMAL(3, 2), default=Decimal("0.00"), nullable=False)
    total_reviews: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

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
    owner: Mapped["User"] = relationship("User")
    accepted_categories: Mapped[list["WasteCategory"]] = relationship(
        "WasteCategory",
        secondary=factory_waste_categories,
        back_populates="factories",
        lazy="selectin"
    )
    drivers: Mapped[list["Driver"]] = relationship(
        "Driver",
        back_populates="factory",
        cascade="all, delete-orphan",
        lazy="selectin"
    )

    # Instruct SQLAlchemy to use the version column for automatic Optimistic Locking checks
    __mapper_args__: ClassVar[dict[str, Any]] = {
        "version_id_col": version
    }

    def __repr__(self) -> str:
        return f"<Factory id={self.id} name={self.name} rating={self.rating}>"
