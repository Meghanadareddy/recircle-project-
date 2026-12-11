from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.core.responses import success_response
from app.core.session import SessionManager
from app.models.factory_review import FactoryReview
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.models.waste_listing import WasteListing
from app.schemas.user import (
    AvatarUploadResponseData,
    NotificationPreferencesUpdate,
    PasswordChangeRequest,
    PublicUserProfileResponseData,
    RewardSummaryResponseData,
    UserProfileResponseData,
    UserProfileUpdate,
    WalletSummaryResponseData,
)
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["User Profile & Account Management"])

# ==========================================
# 1. Profile Management
# ==========================================
@router.get(
    "/me",
    status_code=status.HTTP_200_OK,
    summary="Retrieve authenticated user's complete profile"
)
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    user_dict = UserProfileResponseData.model_validate(current_user).model_dump()
    if current_user.role == "factory":
        from app.repositories.factory_repository import FactoryRepository
        repo = FactoryRepository(db)
        factory = await repo.get_factory_by_user_id(current_user.id)
        if factory:
            user_dict["factory_name"] = factory.name
            user_dict["city"] = factory.city
            user_dict["state"] = factory.state
            user_dict["pincode"] = factory.pincode
            user_dict["factory_id"] = factory.id
            if not user_dict.get("address"):
                user_dict["address"] = factory.address
    return success_response(
        data=user_dict,
        message="Profile details retrieved successfully."
    )

@router.put(
    "/me",
    status_code=status.HTTP_200_OK,
    summary="Update profile information"
)
async def update_me(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    user = await service.update_profile(current_user.id, payload)

    if current_user.role == "factory" and (payload.factory_name or payload.city or payload.state or payload.pincode or payload.address):
        from app.repositories.factory_repository import FactoryRepository
        repo = FactoryRepository(db)
        factory = await repo.get_factory_by_user_id(current_user.id)
        if factory:
            if payload.factory_name:
                factory.name = payload.factory_name
            if payload.city:
                factory.city = payload.city
            if payload.state:
                factory.state = payload.state
            if payload.pincode:
                factory.pincode = payload.pincode
            if payload.address:
                factory.address = payload.address
            await db.commit()

    user_dict = UserProfileResponseData.model_validate(user).model_dump()
    if current_user.role == "factory":
        from app.repositories.factory_repository import FactoryRepository
        repo = FactoryRepository(db)
        factory = await repo.get_factory_by_user_id(current_user.id)
        if factory:
            user_dict["factory_name"] = factory.name
            user_dict["city"] = factory.city
            user_dict["state"] = factory.state
            user_dict["pincode"] = factory.pincode
            user_dict["factory_id"] = factory.id

    return success_response(
        data=user_dict,
        message="Profile details updated successfully."
    )

@router.post(
    "/me/avatar",
    status_code=status.HTTP_200_OK,
    summary="Upload or replace profile avatar"
)
@router.patch(
    "/me/avatar",
    status_code=status.HTTP_200_OK,
    summary="Upload or replace profile avatar"
)
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not file.content_type or not file.content_type.startswith("image/"):
        from app.core.exceptions import AppException
        raise AppException(
            code="INVALID_MIME_TYPE",
            message="Only image files are permitted for avatars.",
            status_code=status.HTTP_400_BAD_REQUEST
        )
        
    service = UserService(db)
    new_avatar_url = await service.upload_avatar(current_user.id, file)
    data = AvatarUploadResponseData(avatar_url=new_avatar_url)
    return success_response(
        data=data.model_dump(),
        message="Avatar image uploaded successfully."
    )

@router.delete(
    "/me/avatar",
    status_code=status.HTTP_200_OK,
    summary="Remove profile avatar"
)
async def remove_avatar(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    await service.remove_avatar(current_user.id)
    return success_response(message="Avatar image removed successfully.")

@router.get(
    "/me/public",
    status_code=status.HTTP_200_OK,
    summary="Retrieve public profile information"
)
async def get_public_profile(
    current_user: User = Depends(get_current_user)
):
    data = PublicUserProfileResponseData.model_validate(current_user)
    return success_response(
        data=data.model_dump(),
        message="Public profile details retrieved."
    )

# ==========================================
# 2. Account Management
# ==========================================
@router.delete(
    "/me",
    status_code=status.HTTP_200_OK,
    summary="Soft delete authenticated account"
)
async def delete_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    await service.soft_delete_user(current_user.id)
    return success_response(message="Account has been successfully closed.")

@router.post(
    "/me/deactivate",
    status_code=status.HTTP_200_OK,
    summary="Temporarily deactivate account"
)
async def deactivate_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    await service.deactivate_user(current_user.id)
    return success_response(message="Account has been temporarily deactivated.")

@router.post(
    "/me/reactivate",
    status_code=status.HTTP_200_OK,
    summary="Reactivate previously deactivated account"
)
async def reactivate_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    await service.reactivate_user(current_user.id)
    return success_response(message="Account has been reactivated.")

@router.get(
    "/me/account-status",
    status_code=status.HTTP_200_OK,
    summary="Retrieve account status and verification information"
)
async def get_account_status(current_user: User = Depends(get_current_user)):
    data = {
        "is_active": current_user.is_active,
        "is_verified": current_user.is_verified,
        "role": current_user.role,
        "created_at": current_user.created_at.isoformat()
    }
    return success_response(data=data, message="Account status details loaded.")

# ==========================================
# 3. User Statistics
# ==========================================
@router.get(
    "/me/dashboard",
    status_code=status.HTTP_200_OK,
    summary="User dashboard overview details"
)
async def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    dashboard_data = await service.get_user_dashboard(current_user.id)
    return success_response(data=dashboard_data, message="Dashboard summary loaded.")

@router.get(
    "/me/statistics",
    status_code=status.HTTP_200_OK,
    summary="User activity statistics totals"
)
@router.get(
    "/me/stats",
    status_code=status.HTTP_200_OK,
    summary="User activity statistics totals (Alias)"
)
async def get_statistics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    dashboard_data = await service.get_user_dashboard(current_user.id)
    data = {
        "total_listings": dashboard_data["total_listings"],
        "active_listings": dashboard_data["active_listings"],
        "completed_pickups": dashboard_data["completed_pickups"],
        "pending_pickups": dashboard_data["pending_pickups"],
        "reward_points": dashboard_data["reward_points"],
        "wallet_balance": dashboard_data["wallet_balance"],
        "environmental_impact": dashboard_data["environmental_impact"]
    }
    return success_response(data=data, message="Activity statistics loaded.")

@router.get(
    "/me/rewards-summary",
    status_code=status.HTTP_200_OK,
    summary="Retrieve reward points balance summary"
)
async def get_rewards_summary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    points = await service.get_reward_points(current_user.id)
    data = RewardSummaryResponseData(reward_points=points)
    return success_response(data=data.model_dump(), message="Reward summary loaded.")

@router.get(
    "/me/wallet-summary",
    status_code=status.HTTP_200_OK,
    summary="Retrieve wallet balance summary"
)
async def get_wallet_summary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    balance = await service.get_wallet_balance(current_user.id)
    data = WalletSummaryResponseData(wallet_balance=balance)
    return success_response(data=data.model_dump(), message="Wallet summary loaded.")

@router.get(
    "/me/activity",
    status_code=status.HTTP_200_OK,
    summary="Retrieve recent account activity log updates"
)
async def get_activity(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    activities = await service.get_user_activity(current_user.id)
    return success_response(data=activities, message="Recent activities loaded.")

# ==========================================
# 4. User Listings
# ==========================================
@router.get(
    "/me/listings",
    status_code=status.HTTP_200_OK,
    summary="Retrieve authenticated user's waste listings"
)
async def get_listings(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    offset = (page - 1) * limit
    query = select(WasteListing).where(
        WasteListing.user_id == current_user.id,
        WasteListing.deleted_at.is_(None)
    ).order_by(WasteListing.created_at.desc()).offset(offset).limit(limit)
    res = await db.execute(query)
    listings = res.scalars().all()
    
    # Format list response
    data = [
        {
            "id": item.id,
            "title": item.title,
            "description": item.description,
            "status": item.status,
            "reward_points_earned": item.reward_points_earned,
            "created_at": item.created_at.isoformat()
        } for item in listings
    ]
    return success_response(data=data, message="User waste listings retrieved.")

@router.get(
    "/me/pickups",
    status_code=status.HTTP_200_OK,
    summary="Retrieve authenticated user's pickup history"
)
async def get_pickups(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    offset = (page - 1) * limit
    query = select(PickupRequest).where(
        PickupRequest.user_id == current_user.id
    ).order_by(PickupRequest.created_at.desc()).offset(offset).limit(limit)
    res = await db.execute(query)
    pickups = res.scalars().all()
    
    data = [
        {
            "id": item.id,
            "factory_id": item.factory_id,
            "status": item.status,
            "scheduled_date": item.scheduled_date.isoformat() if item.scheduled_date else None,
            "actual_weight_kg": float(item.actual_weight_kg) if item.actual_weight_kg else 0.00,
            "created_at": item.created_at.isoformat()
        } for item in pickups
    ]
    return success_response(data=data, message="User pickup history retrieved.")

@router.get(
    "/me/reviews",
    status_code=status.HTTP_200_OK,
    summary="Retrieve reviews associated with completed pickups"
)
async def get_reviews(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query = select(FactoryReview).join(PickupRequest).where(
        PickupRequest.user_id == current_user.id
    ).order_by(FactoryReview.created_at.desc())
    res = await db.execute(query)
    reviews = res.scalars().all()
    
    data = [
        {
            "id": item.id,
            "pickup_request_id": item.pickup_request_id,
            "rating": item.rating,
            "comment": item.comment,
            "created_at": item.created_at.isoformat()
        } for item in reviews
    ]
    return success_response(data=data, message="User submitted factory reviews retrieved.")

# ==========================================
# 5. Notification Preferences
# ==========================================
@router.get(
    "/me/preferences",
    status_code=status.HTTP_200_OK,
    summary="Retrieve notification preferences"
)
async def get_preferences(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    prefs = await service.get_preferences(current_user.id)
    return success_response(data=prefs, message="Notification preferences loaded.")

@router.put(
    "/me/preferences",
    status_code=status.HTTP_200_OK,
    summary="Update notification preferences"
)
async def update_preferences(
    payload: NotificationPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    prefs = await service.update_preferences(
        current_user.id, 
        payload.model_dump(exclude_none=True)
    )
    return success_response(data=prefs, message="Notification preferences updated successfully.")

# ==========================================
# 6. Security & Devices
# ==========================================
@router.get(
    "/me/security",
    status_code=status.HTTP_200_OK,
    summary="Retrieve account security information"
)
async def get_security(current_user: User = Depends(get_current_user)):
    data = {
        "role": current_user.role,
        "is_verified": current_user.is_verified,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at.isoformat(),
        "updated_at": current_user.updated_at.isoformat()
    }
    return success_response(data=data, message="Security information retrieved.")

@router.post(
    "/me/change-password",
    status_code=status.HTTP_200_OK,
    summary="Change account password"
)
async def change_password(
    payload: PasswordChangeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = UserService(db)
    await service.change_password(current_user.id, payload)
    return success_response(message="Password updated successfully. All other sessions revoked.")

@router.get(
    "/me/login-history",
    status_code=status.HTTP_200_OK,
    summary="Retrieve recent login history list logs"
)
async def get_login_history(current_user: User = Depends(get_current_user)):
    logs = await SessionManager.get_login_history(current_user.id)
    return success_response(data=logs, message="Recent login attempts history retrieved.")

@router.get(
    "/me/devices",
    status_code=status.HTTP_200_OK,
    summary="Retrieve active login device sessions list"
)
async def get_devices(current_user: User = Depends(get_current_user)):
    sessions = await SessionManager.get_active_sessions(current_user.id)
    return success_response(data=sessions, message="Active device sessions retrieved.")

@router.delete(
    "/me/devices/{session_id}",
    status_code=status.HTTP_200_OK,
    summary="Revoke a specific active session ID"
)
async def revoke_device(
    session_id: str,
    current_user: User = Depends(get_current_user)
):
    success = await SessionManager.revoke_session(current_user.id, session_id)
    if not success:
        return success_response(message="Session not found or already closed.")
    return success_response(message="Target device session revoked.")
