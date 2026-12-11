from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import DECIMAL, BigInteger, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.pickup_request import PickupRequest
    from app.models.user import User

class RewardTransaction(Base):
    __tablename__ = "reward_transactions"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    pickup_request_id: Mapped[int | None] = mapped_column(
        BigInteger, 
        ForeignKey("pickup_requests.id", ondelete="SET_NULL"), 
        default=None, 
        nullable=True
    )
    type: Mapped[str] = mapped_column(
        Enum("credit", "debit", "redemption", "bonus", name="transaction_types"), 
        nullable=False
    )
    points: Mapped[int] = mapped_column(Integer, nullable=False) # Can be positive or negative
    balance_after: Mapped[int] = mapped_column(Integer, nullable=False) # Snapshot of points after
    amount: Mapped[Decimal | None] = mapped_column(DECIMAL(10, 2), default=None, nullable=True) # Cash value if redemption
    description: Mapped[str] = mapped_column(String(255), nullable=False)
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, 
        default=datetime.utcnow, 
        onupdate=datetime.utcnow, 
        nullable=False
    )

    # Relationships
    user: Mapped["User"] = relationship("User")
    pickup_request: Mapped[Optional["PickupRequest"]] = relationship("PickupRequest")

    def __repr__(self) -> str:
        return f"<RewardTransaction id={self.id} type={self.type} points={self.points} balance_after={self.balance_after}>"
