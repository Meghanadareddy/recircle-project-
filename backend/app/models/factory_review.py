from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import BigInteger, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.factory import Factory
    from app.models.pickup_request import PickupRequest
    from app.models.user import User

class FactoryReview(Base):
    __tablename__ = "factory_reviews"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    factory_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("factories.id", ondelete="CASCADE"), nullable=False)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    pickup_request_id: Mapped[int] = mapped_column(
        BigInteger, 
        ForeignKey("pickup_requests.id", ondelete="CASCADE"), 
        nullable=False
    )
    rating: Mapped[int] = mapped_column(Integer, nullable=False) # TINYINT 1 to 5
    comment: Mapped[str | None] = mapped_column(Text, default=None, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, 
        default=datetime.utcnow, 
        onupdate=datetime.utcnow, 
        nullable=False
    )

    # Relationships
    factory: Mapped["Factory"] = relationship("Factory")
    user: Mapped["User"] = relationship("User")
    pickup_request: Mapped["PickupRequest"] = relationship("PickupRequest")

    @property
    def user_name(self) -> str:
        return self.user.name if (self.user and hasattr(self.user, 'name')) else "Verified Recycler"

    @property
    def user_avatar(self) -> str | None:
        return self.user.avatar_url if self.user else None

    def __repr__(self) -> str:
        return f"<FactoryReview id={self.id} rating={self.rating}>"
