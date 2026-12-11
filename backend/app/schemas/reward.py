from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field


class RedemptionRequest(BaseModel):
    points: int = Field(..., gt=0, description="Amount of points to redeem (must be positive integer).")

class RewardTransactionResponseData(BaseModel):
    id: int
    user_id: int
    pickup_request_id: int | None = None
    type: str
    points: int
    balance_after: int
    amount: Decimal | None = None
    description: str
    created_at: datetime

    model_config = {
        "from_attributes": True
    }

class RewardDashboard(BaseModel):
    reward_points: int
    wallet_balance: Decimal
    lifetime_points_earned: int
    monthly_points_earned: int
    active_pickups_count: int

class RewardMonthlySummary(BaseModel):
    month: int
    year: int
    points_earned: int
    points_redeemed: int
    cash_payout: Decimal


class RewardApproveRequest(BaseModel):
    pickup_request_id: int = Field(..., description="Completed pickup request ID to approve rewards for")


class AdminAdjustmentRequest(BaseModel):
    user_id: int = Field(..., description="Target user ID")
    points: int = Field(..., description="Adjusting points (can be positive or negative)")
    amount: Decimal | None = Field(None, description="Adjusting monetary cash value")
    description: str = Field(..., min_length=5, description="Auditing reason description")


class AdminReversalRequest(BaseModel):
    transaction_id: int = Field(..., description="Transaction ID to reverse")

