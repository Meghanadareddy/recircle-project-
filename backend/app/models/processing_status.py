from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, DateTime, Enum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.pickup_request import PickupRequest
    from app.models.user import User

class ProcessingStatus(Base):
    __tablename__ = "processing_status"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    pickup_request_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("pickup_requests.id", ondelete="CASCADE"), nullable=False)
    stage: Mapped[str] = mapped_column(
        Enum("received", "sorting", "processing", "recycled", name="processing_stages"), 
        nullable=False
    )
    note: Mapped[str | None] = mapped_column(String, default=None, nullable=True)
    updated_by: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False) # Worker user ID

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, 
        default=datetime.utcnow, 
        onupdate=datetime.utcnow, 
        nullable=False
    )

    # Relationships
    pickup_request: Mapped["PickupRequest"] = relationship("PickupRequest", back_populates="processing_history")
    operator: Mapped["User"] = relationship("User")

    def __repr__(self) -> str:
        return f"<ProcessingStatus id={self.id} request_id={self.pickup_request_id} stage={self.stage}>"
