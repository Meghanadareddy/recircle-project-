from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, ClassVar

from sqlalchemy import DECIMAL, BigInteger, Date, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.factory import Factory
    from app.models.processing_status import ProcessingStatus
    from app.models.user import User
    from app.models.waste_listing import WasteListing

class PickupRequest(Base):
    __tablename__ = "pickup_requests"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    waste_listing_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("waste_listings.id", ondelete="CASCADE"), nullable=False)
    factory_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("factories.id", ondelete="RESTRICT"), nullable=False)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False) # Lister's user ID
    status: Mapped[str] = mapped_column(
        Enum("pending", "requested", "accepted", "rejected", "scheduled", "driver_assigned", "in_transit", "arrived", "collected", "processing", "recycled", "completed", "cancelled", name="pickup_statuses"), 
        default="pending", 
        nullable=False
    )
    message: Mapped[str | None] = mapped_column(String, default=None, nullable=True)
    offered_price: Mapped[Decimal | None] = mapped_column(DECIMAL(10, 2), default=None, nullable=True)
    scheduled_date: Mapped[date | None] = mapped_column(Date, default=None, nullable=True)
    scheduled_time_slot: Mapped[str | None] = mapped_column(String(50), default=None, nullable=True)
    rejection_reason: Mapped[str | None] = mapped_column(String, default=None, nullable=True)
    driver_name: Mapped[str | None] = mapped_column(String(120), default=None, nullable=True)
    driver_phone: Mapped[str | None] = mapped_column(String(15), default=None, nullable=True)
    vehicle_number: Mapped[str | None] = mapped_column(String(20), default=None, nullable=True)
    truck_lat: Mapped[Decimal | None] = mapped_column(DECIMAL(10, 7), default=None, nullable=True)
    truck_lng: Mapped[Decimal | None] = mapped_column(DECIMAL(10, 7), default=None, nullable=True)
    actual_weight_kg: Mapped[Decimal | None] = mapped_column(DECIMAL(8, 2), default=None, nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, default=None, nullable=True)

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
    listing: Mapped["WasteListing"] = relationship("WasteListing")
    factory: Mapped["Factory"] = relationship("Factory")
    user: Mapped["User"] = relationship("User") # Lister profile
    processing_history: Mapped[list["ProcessingStatus"]] = relationship(
        "ProcessingStatus", 
        back_populates="pickup_request",
        cascade="all, delete-orphan",
        order_by="ProcessingStatus.created_at.asc()"
    )

    @property
    def factory_name(self) -> str:
        if self.factory and getattr(self.factory, "name", None):
            return self.factory.name
        return "Recycling Facility"

    # Instruct SQLAlchemy to use the version column for automatic Optimistic Locking checks
    __mapper_args__: ClassVar[dict[str, Any]] = {
        "version_id_col": version
    }

    def __repr__(self) -> str:
        return f"<PickupRequest id={self.id} status={self.status} factory_id={self.factory_id}>"
