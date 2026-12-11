from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, require_admin, require_factory
from app.core.responses import paginated_response, success_response
from app.models.user import User
from app.schemas.reward import (
    AdminAdjustmentRequest,
    AdminReversalRequest,
    RedemptionRequest,
    RewardApproveRequest,
    RewardTransactionResponseData,
)
from app.services.reward_service import RewardService
from app.services.wallet_service import WalletService

router = APIRouter(prefix="/rewards", tags=["Rewards & Financial Wallet Ledger Management"])

# ==========================================
# 1. User Reward & Wallet APIs
# ==========================================
@router.get(
    "/dashboard",
    status_code=status.HTTP_200_OK,
    summary="Retrieve user rewards and cash dashboard totals"
)
async def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    dashboard_data = await service.get_reward_dashboard(current_user.id)
    return success_response(
        data=dashboard_data,
        message="Reward dashboard totals retrieved."
    )

@router.get(
    "/wallet",
    status_code=status.HTTP_200_OK,
    summary="Retrieve wallet information and current balance"
)
async def get_wallet(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    dashboard_data = await service.get_reward_dashboard(current_user.id)
    return success_response(data=dashboard_data, message="Wallet details loaded.")

@router.get(
    "/transactions",
    status_code=status.HTTP_200_OK,
    summary="Retrieve wallet transaction history"
)
async def get_transactions(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    txs, total = await service.repository.list_user_transactions(current_user.id, limit, offset)
    data = [RewardTransactionResponseData.model_validate(tx).model_dump() for tx in txs]
    return paginated_response(
        data=data,
        total=total,
        limit=limit,
        offset=offset,
        message="Ledger transactions retrieved successfully."
    )

@router.get(
    "/transactions/{transaction_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve specific transaction details"
)
async def get_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    tx = await service.get_transaction_details(transaction_id, current_user.id)
    data = RewardTransactionResponseData.model_validate(tx)
    return success_response(data=data.model_dump(), message="Transaction details retrieved.")

@router.get(
    "/summary",
    status_code=status.HTTP_200_OK,
    summary="Retrieve lifetime rewards summary"
)
async def get_summary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    data = await service.get_rewards_summary(current_user.id)
    return success_response(data=data, message="Lifetime rewards summary loaded.")

# ==========================================
# 2. Reward Redemption APIs
# ==========================================
@router.get(
    "/redemption-options",
    status_code=status.HTTP_200_OK,
    summary="Retrieve available reward redemption options"
)
async def get_redemption_options(
    current_user: User = Depends(get_current_user)
):
    options = [
        {
            "id": "upi",
            "name": "Cash Payout (UPI/Bank)",
            "rate_description": "10 points = 1 INR",
            "minimum_points": 100
        },
        {
            "id": "amazon_voucher",
            "name": "Amazon India Gift Voucher",
            "rate_description": "10 points = 1 INR",
            "minimum_points": 500
        },
        {
            "id": "green_fund",
            "name": "Donate to ReCircle Green Fund",
            "rate_description": "10 points = 1 INR donation",
            "minimum_points": 50
        }
    ]
    return success_response(data=options, message="Redemption options retrieved.")

@router.post(
    "/redeem",
    status_code=status.HTTP_200_OK,
    summary="Redeem points for wallet cash balance"
)
async def redeem_points(
    payload: RedemptionRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WalletService(db)
    tx = await service.redeem_points(current_user.id, payload)
    data = RewardTransactionResponseData.model_validate(tx)
    return success_response(
        data=data.model_dump(),
        message="Redemption transaction executed successfully."
    )

@router.get(
    "/redemptions",
    status_code=status.HTTP_200_OK,
    summary="Retrieve point redemptions history"
)
async def get_redemptions(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    records, total = await service.get_redemptions_history(current_user.id, limit, offset)
    data = [RewardTransactionResponseData.model_validate(r).model_dump() for r in records]
    return paginated_response(
        data=data,
        total=total,
        limit=limit,
        offset=offset,
        message="Redemptions history retrieved."
    )

@router.get(
    "/redemptions/{redemption_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve redemption details"
)
async def get_redemption(
    redemption_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    tx = await service.get_redemption_details(redemption_id, current_user.id)
    data = RewardTransactionResponseData.model_validate(tx)
    return success_response(data=data.model_dump(), message="Redemption details retrieved.")

# ==========================================
# 3. Factory Reward APIs
# ==========================================
@router.post(
    "/approve",
    status_code=status.HTTP_200_OK,
    summary="Approve rewards after successful recycling confirmation"
)
async def approve_rewards(
    payload: RewardApproveRequest,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    tx = await service.approve_rewards(payload.pickup_request_id, current_factory)
    data = RewardTransactionResponseData.model_validate(tx)
    return success_response(data=data.model_dump(), message="Rewards approved and released to user.")

@router.get(
    "/pending-approvals",
    status_code=status.HTTP_200_OK,
    summary="Retrieve pending reward approvals (Factory only)"
)
async def get_pending_approvals(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    pickups, total = await service.get_pending_approvals(current_factory, limit, offset)
    # Return simple structures
    data = [
        {
            "id": p.id,
            "waste_listing_id": p.waste_listing_id,
            "user_id": p.user_id,
            "actual_weight_kg": float(p.actual_weight_kg) if p.actual_weight_kg else None,
            "completed_at": p.completed_at.isoformat() if p.completed_at else None
        } for p in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Pending reward approvals retrieved.")

@router.get(
    "/approved",
    status_code=status.HTTP_200_OK,
    summary="Retrieve approved reward history (Factory only)"
)
async def get_approved(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    pickups, total = await service.get_approved_approvals(current_factory, limit, offset)
    data = [
        {
            "id": p.id,
            "waste_listing_id": p.waste_listing_id,
            "user_id": p.user_id,
            "actual_weight_kg": float(p.actual_weight_kg) if p.actual_weight_kg else None,
            "completed_at": p.completed_at.isoformat() if p.completed_at else None
        } for p in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Approved reward history retrieved.")

# ==========================================
# 4. Administrative APIs
# ==========================================
@router.get(
    "/analytics",
    status_code=status.HTTP_200_OK,
    summary="Reward analytics dashboard"
)
async def get_rewards_analytics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    data = await service.get_rewards_analytics()
    return success_response(data=data, message="Reward analytics compiled successfully.")

@router.get(
    "/ledger",
    status_code=status.HTTP_200_OK,
    summary="Retrieve complete financial ledger (Admin only)"
)
async def get_ledger(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    records, total = await service.get_ledger_history(limit, offset)
    data = [RewardTransactionResponseData.model_validate(r).model_dump() for r in records]
    return paginated_response(
        data=data,
        total=total,
        limit=limit,
        offset=offset,
        message="Complete financial ledger records retrieved."
    )

@router.post(
    "/adjustment",
    status_code=status.HTTP_200_OK,
    summary="Manual wallet adjustment (Admin only)"
)
async def manual_adjustment(
    payload: AdminAdjustmentRequest,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = WalletService(db)
    tx = await service.apply_adjustment(
        current_admin,
        payload.user_id,
        payload.points,
        payload.amount,
        payload.description
    )
    data = RewardTransactionResponseData.model_validate(tx)
    return success_response(data=data.model_dump(), message="Manual ledger adjustment applied successfully.")

@router.post(
    "/reverse",
    status_code=status.HTTP_200_OK,
    summary="Reverse an incorrect transaction (Admin only)"
)
async def reverse_transaction(
    payload: AdminReversalRequest,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    tx = await service.reverse_transaction(payload.transaction_id, current_admin)
    data = RewardTransactionResponseData.model_validate(tx)
    return success_response(data=data.model_dump(), message="Ledger transaction reversed successfully.")

@router.get(
    "/audit",
    status_code=status.HTTP_200_OK,
    summary="Financial audit history (Admin only)"
)
async def get_financial_audit(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    records, total = await service.get_financial_audit(limit, offset)
    # Return simple action objects
    data = [
        {
            "id": r.id,
            "admin_id": r.admin_id,
            "action": r.action,
            "target_type": r.target_type,
            "target_id": r.target_id,
            "note": r.note,
            "created_at": r.created_at.isoformat()
        } for r in records
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Financial audit action logs retrieved.")
