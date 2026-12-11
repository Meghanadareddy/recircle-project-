from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, ClassVar

from sqlalchemy import DECIMAL, JSON, BigInteger, Date, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.waste_category import WasteCategory

class WasteListing(Base):
    __tablename__ = "waste_listings"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category_id: Mapped[int] = mapped_column(Integer, ForeignKey("waste_categories.id", ondelete="RESTRICT"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=False)
    quantity_kg: Mapped[Decimal] = mapped_column(DECIMAL(8, 2), nullable=False)
    quantity_unit: Mapped[str] = mapped_column(
        Enum("kg", "pieces", "litres", name="listing_units"), 
        default="kg", 
        nullable=False
    )
    status: Mapped[str] = mapped_column(
        Enum(
            "draft",
            "active",
            "requested",
            "accepted",
            "scheduled",
            "in_transit",
            "collected",
            "processing",
            "completed",
            "cancelled",
            name="listing_statuses"
        ), 
        default="draft", 
        nullable=False
    )
    pickup_address: Mapped[str] = mapped_column(String, nullable=False)
    pickup_latitude: Mapped[Decimal] = mapped_column(DECIMAL(10, 7), nullable=False)
    pickup_longitude: Mapped[Decimal] = mapped_column(DECIMAL(10, 7), nullable=False)
    pickup_city: Mapped[str] = mapped_column(String(100), nullable=False)
    preferred_pickup_date: Mapped[date | None] = mapped_column(Date, default=None, nullable=True)
    preferred_time_slot: Mapped[str | None] = mapped_column(String(50), default=None, nullable=True)
    images: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False) # JSON array of Cloudinary URLs
    reward_points_earned: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    notes: Mapped[str | None] = mapped_column(String, default=None, nullable=True)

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
    category: Mapped["WasteCategory"] = relationship("WasteCategory")

    # Instruct SQLAlchemy to use the version column for automatic Optimistic Locking checks
    __mapper_args__: ClassVar[dict[str, Any]] = {
        "version_id_col": version
    }

    def __repr__(self) -> str:
        return f"<WasteListing id={self.id} title={self.title} status={self.status}>"
