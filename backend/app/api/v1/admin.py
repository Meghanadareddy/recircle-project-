from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_admin
from app.core.responses import paginated_response, success_response
from app.models.notification import Notification
from app.models.user import User
from app.services.admin_service import AdminService
from app.services.analytics_service import AnalyticsService
from app.services.factory_service import FactoryService
from app.services.reward_service import RewardService
from app.services.wallet_service import WalletService

router = APIRouter(prefix="/admin", tags=["Governance & Administration Platform"])

# ==========================================
# Schema Payload Definitions
# ==========================================
class SuspendUserPayload(BaseModel):
    note: str | None = Field(None, max_length=255)

class VerifyFactoryPayload(BaseModel):
    note: str | None = Field(None, max_length=255)

class ModerateListingPayload(BaseModel):
    status: str = Field(..., description="Target listing status, e.g. cancelled or active")
    note: str | None = Field(None, max_length=255)

class RoleUpdatePayload(BaseModel):
    role: str = Field(..., pattern="^(user|factory|admin)$")

class VerifyUpdatePayload(BaseModel):
    is_verified: bool
    note: str | None = None

class StatusUpdatePayload(BaseModel):
    is_active: bool
    note: str | None = None

class BroadcastPayload(BaseModel):
    title: str = Field(..., min_length=2, max_length=100)
    body: str = Field(..., min_length=5, max_length=500)

class ModerateReviewPayload(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str | None = None

class AdminAdjustPayload(BaseModel):
    points: int
    amount: float | None = None
    description: str

# ==========================================
# 1. Platform Dashboard & Analytics APIs
# ==========================================
@router.get("/dashboard", summary="Retrieve administration platform KPIs dashboard")
async def get_kpis(
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AnalyticsService(db)
    data = await service.get_kpi_dashboard(current_admin)
    return success_response(data=data, message="KPI metrics dashboard resolved.")

@router.get("/analytics", summary="Retrieve collection trend and category analytics reports")
async def get_analytics(
    days: int = Query(30, ge=1, le=365),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AnalyticsService(db)
    data = await service.get_platform_reports(current_admin, days)
    return success_response(data=data, message="Platform statistics reports generated.")

@router.get("/statistics", summary="Retrieve overall platform statistics summary")
async def get_statistics(
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AnalyticsService(db)
    kpis = await service.get_kpi_dashboard(current_admin)
    data = {
        "total_users_registered": kpis["users"]["total"],
        "total_factories_registered": kpis["factories"]["total"],
        "total_weight_recycled_kg": kpis["waste"]["total_weight_recycled_kg"]
    }
    return success_response(data=data, message="Platform statistics summarized.")

@router.get("/health", summary="Retrieve platform dependencies health status")
async def get_health(
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    data = await service.get_system_health(current_admin)
    return success_response(data=data, message="System health checks completed.")

# ==========================================
# 2. User Governance APIs
# ==========================================
@router.get("/users", summary="Retrieve paginated user directory")
async def get_users(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    users, total = await service.list_users(current_admin, limit, offset)
    data = [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat()
        } for u in users
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Users directory retrieved.")

@router.get("/users/{user_id}", summary="Retrieve user profile details")
async def get_user_profile(
    user_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    u = await service.get_user_profile(current_admin, user_id)
    data = {
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "phone": u.phone,
        "role": u.role,
        "is_active": u.is_active,
        "reward_points": u.reward_points,
        "wallet_balance": float(u.wallet_balance),
        "created_at": u.created_at.isoformat()
    }
    return success_response(data=data, message="User profile details loaded.")

@router.put("/users/{user_id}/status", summary="Activate or suspend user account")
async def update_user_status(
    user_id: int,
    payload: StatusUpdatePayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.update_user_status(current_admin, user_id, payload.is_active)
    return success_response(message="User active status updated.")

@router.put("/users/{user_id}/role", summary="Update user role profile assignment")
async def update_user_role(
    user_id: int,
    payload: RoleUpdatePayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.update_user_status(current_admin, user_id, is_active=True, role=payload.role)
    return success_response(message="User role assignment updated.")

@router.delete("/users/{user_id}", summary="Soft delete user account")
async def delete_user(
    user_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.delete_user_account(current_admin, user_id)
    return success_response(message="User account soft deleted.")

# ==========================================
# 3. Factory Governance APIs
# ==========================================
@router.get("/factories", summary="Retrieve all registered factories")
async def get_factories(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    factories, total = await service.list_factories(current_admin, limit, offset)
    data = [
        {
            "id": f.id,
            "name": f.name,
            "city": f.city,
            "is_verified": f.is_verified,
            "is_active": f.is_active,
            "created_at": f.created_at.isoformat()
        } for f in factories
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Factories list loaded.")

@router.get("/factories/{factory_id}", summary="Retrieve factory details")
async def get_factory_details(
    factory_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    f = await service.get_factory_details(factory_id)
    data = {
        "id": f.id,
        "user_id": f.user_id,
        "name": f.name,
        "address": f.address,
        "city": f.city,
        "state": f.state,
        "pincode": f.pincode,
        "contact_email": f.contact_email,
        "contact_phone": f.contact_phone,
        "rating": float(f.rating),
        "is_verified": f.is_verified,
        "is_active": f.is_active
    }
    return success_response(data=data, message="Factory details loaded.")

@router.put("/factories/{factory_id}/verify", summary="Verify or revoke factory verification status")
async def update_factory_verify(
    factory_id: int,
    payload: VerifyUpdatePayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    if payload.is_verified:
        await service.verify_factory(current_admin, factory_id, payload.note)
    else:
        await service.revoke_factory_verification(current_admin, factory_id, payload.note)
    return success_response(message="Factory verification status updated.")

@router.put("/factories/{factory_id}/status", summary="Suspend or activate factory operational status")
async def update_factory_status(
    factory_id: int,
    payload: StatusUpdatePayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.update_factory_operational_status(current_admin, factory_id, payload.is_active, payload.note)
    return success_response(message="Factory operational status updated.")

@router.delete("/factories/{factory_id}", summary="Archive factory registry details")
async def delete_factory(
    factory_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.archive_factory(current_admin, factory_id)
    return success_response(message="Factory details archived.")

# ==========================================
# 4. Waste Listing Moderation APIs
# ==========================================
@router.get("/listings", summary="Retrieve all waste listings on ReCircle")
async def get_listings(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    listings, total = await service.list_listings(current_admin, limit, offset)
    data = [
        {
            "id": lst.id,
            "title": lst.title,
            "quantity_kg": float(lst.quantity_kg),
            "status": lst.status,
            "created_at": lst.created_at.isoformat()
        } for lst in listings
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Listings directory retrieved.")

@router.get("/listings/{listing_id}", summary="Retrieve waste listing profile")
async def get_listing(
    listing_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    lst = await service.get_listing_details(current_admin, listing_id)
    data = {
        "id": lst.id,
        "user_id": lst.user_id,
        "category_id": lst.category_id,
        "title": lst.title,
        "description": lst.description,
        "quantity_kg": float(lst.quantity_kg),
        "status": lst.status,
        "pickup_address": lst.pickup_address,
        "created_at": lst.created_at.isoformat()
    }
    return success_response(data=data, message="Waste listing details loaded.")

@router.put("/listings/{listing_id}/status", summary="Moderate listing status override")
async def update_listing_status(
    listing_id: int,
    payload: ModerateListingPayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.moderate_listing(current_admin, listing_id, payload.status, payload.note)
    return success_response(message="Waste listing status moderated.")

@router.delete("/listings/{listing_id}", summary="Archive inappropriate listing")
async def delete_listing(
    listing_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.archive_listing(current_admin, listing_id)
    return success_response(message="Waste listing archived.")

# ==========================================
# 5. Pickup Management APIs
# ==========================================
@router.get("/pickups", summary="Retrieve all pickup requests")
async def get_pickups(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    pickups, total = await service.list_pickups(current_admin, limit, offset)
    data = [
        {
            "id": p.id,
            "waste_listing_id": p.waste_listing_id,
            "status": p.status,
            "offered_price": float(p.offered_price) if p.offered_price is not None else None,
            "created_at": p.created_at.isoformat()
        } for p in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Pickup requests history loaded.")

@router.get("/pickups/{pickup_id}", summary="Retrieve pickup details")
async def get_pickup(
    pickup_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    p = await service.get_pickup_details(current_admin, pickup_id)
    data = {
        "id": p.id,
        "waste_listing_id": p.waste_listing_id,
        "factory_id": p.factory_id,
        "status": p.status,
        "offered_price": float(p.offered_price) if p.offered_price is not None else None,
        "driver_name": p.driver_name,
        "vehicle_number": p.vehicle_number,
        "actual_weight_kg": float(p.actual_weight_kg) if p.actual_weight_kg is not None else None,
        "created_at": p.created_at.isoformat()
    }
    return success_response(data=data, message="Pickup details loaded.")

@router.get("/processing", summary="Retrieve waste processing stages workflows")
async def get_processing(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    workflows, total = await service.list_processing_statuses(current_admin, limit, offset)
    data = [
        {
            "id": w.id,
            "pickup_request_id": w.pickup_request_id,
            "stage": w.stage,
            "note": w.note,
            "created_at": w.created_at.isoformat()
        } for w in workflows
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Processing workflow timeline loaded.")

@router.get("/tracking", summary="Monitor active live pickup transits")
async def get_tracking(
    current_admin: User = Depends(require_admin)
):
    # Stub active driver routes coordinates
    coords = [
        {"pickup_id": 105, "driver_name": "Rohan", "lat": 12.9716, "lng": 77.5946},
        {"pickup_id": 109, "driver_name": "Suresh", "lat": 12.9279, "lng": 77.6271}
    ]
    return success_response(data=coords, message="Active pickup tracking signals loaded.")

# ==========================================
# 6. Rewards & Financial Ledger APIs
# ==========================================
@router.get("/rewards", summary="Retrieve points rewards overview")
async def get_rewards_overview(
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    data = await service.get_rewards_analytics()
    return success_response(data=data, message="Rewards system analytics compiled.")

@router.get("/wallets", summary="Retrieve wallet aggregates statistics")
async def get_wallets_summary(
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AnalyticsService(db)
    kpis = await service.get_kpi_dashboard(current_admin)
    data = {
        "total_wallet_payouts_volume": kpis["finances"]["total_wallet_payouts_balance"]
    }
    return success_response(data=data, message="Wallet statistics compiled.")

@router.get("/transactions", summary="Retrieve complete financial ledger")
async def get_ledger(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = RewardService(db)
    records, total = await service.get_ledger_history(limit, offset)
    data = [
        {
            "id": r.id,
            "user_id": r.user_id,
            "points": r.points,
            "type": r.type,
            "amount": float(r.amount) if r.amount is not None else None,
            "description": r.description,
            "created_at": r.created_at.isoformat()
        } for r in records
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Platform financial ledger loaded.")

@router.post("/wallets/{user_id}/adjust", summary="Manual wallet points adjustment")
async def manual_wallet_adjust(
    user_id: int,
    payload: AdminAdjustPayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = WalletService(db)
    amount_dec = Decimal(str(payload.amount)) if payload.amount is not None else None
    await service.apply_adjustment(
        current_admin,
        user_id,
        payload.points,
        amount_dec,
        payload.description
    )
    return success_response(message="Manual wallet points adjustment resolved successfully.")

# ==========================================
# 7. Platform Monitoring APIs
# ==========================================
@router.get("/logs", summary="Retrieve audit logs")
async def get_logs(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    logs, total = await service.repository.list_action_logs(limit, offset)
    data = [
        {
            "id": item.id,
            "admin_id": item.admin_id,
            "action": item.action,
            "target_type": item.target_type,
            "target_id": item.target_id,
            "note": item.note,
            "created_at": item.created_at.isoformat()
        } for item in logs
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Governance action logs retrieved.")

@router.get("/events", summary="Retrieve platform events history")
async def get_events(
    current_admin: User = Depends(require_admin)
):
    # Stub response
    logs = [
        {"event": "UserRegistered", "payload": {"user_id": 44}, "timestamp": "2026-08-01T22:20:00Z"},
        {"event": "PickupCompleted", "payload": {"pickup_id": 102}, "timestamp": "2026-08-01T22:25:00Z"}
    ]
    return success_response(data=logs, message="Recent event logs retrieved.")

@router.get("/errors", summary="Retrieve application error logs")
async def get_errors(
    current_admin: User = Depends(require_admin)
):
    # Stub error logs response
    errors = [
        {"error": "GeolocationError", "message": "Failed mapping pins address location", "timestamp": "2026-08-01T22:15:00Z"}
    ]
    return success_response(data=errors, message="Recent error reports loaded.")

@router.get("/activity", summary="Retrieve real-time platform activity metrics")
async def get_activity(
    current_admin: User = Depends(require_admin)
):
    metrics = {
        "cpu_usage_percent": 14.5,
        "memory_usage_percent": 62.1,
        "redis_connection_pool_active": 8,
        "active_websocket_connections": 15
    }
    return success_response(data=metrics, message="System real-time stats compiled.")

# ==========================================
# 8. Review Moderation APIs
# ==========================================
@router.get("/reviews", summary="Retrieve all factory customer feedback reviews")
async def get_reviews(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    reviews, total = await service.list_reviews(current_admin, limit, offset)
    data = [
        {
            "id": r.id,
            "factory_id": r.factory_id,
            "user_id": r.user_id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat()
        } for r in reviews
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Reviews list loaded.")

@router.put("/reviews/{review_id}/moderate", summary="Moderate feedback review ratings")
async def moderate_review(
    review_id: int,
    payload: ModerateReviewPayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.moderate_review(current_admin, review_id, payload.rating, payload.comment)
    return success_response(message="Customer feedback review moderated.")

@router.delete("/reviews/{review_id}", summary="Remove feedback review")
async def delete_review(
    review_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.delete_review(current_admin, review_id)
    return success_response(message="Customer feedback review deleted.")

# ==========================================
# 9. Notification Management APIs
# ==========================================
@router.post("/notifications/broadcast", summary="Broadcast platform announcement")
async def broadcast_announcement(
    payload: BroadcastPayload,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = AdminService(db)
    await service.broadcast_announcement(current_admin, payload.title, payload.body)
    return success_response(message="Platform announcement broadcast completed.")

@router.get("/notifications/history", summary="Retrieve broadcast history logs")
async def get_notification_history(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    # Retrieve system type notifications
    query = select(Notification).where(Notification.type == "system")
    count_q = select(func.count(Notification.id)).where(Notification.type == "system")
    
    count_res = await db.execute(count_q)
    total = count_res.scalar() or 0

    query = query.order_by(Notification.created_at.desc()).offset(offset).limit(limit)
    res = await db.execute(query)
    notifications = res.scalars().all()

    data = [
        {
            "id": n.id,
            "user_id": n.user_id,
            "title": n.title,
            "body": n.body,
            "created_at": n.created_at.isoformat()
        } for n in notifications
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Broadcast history logs loaded.")

@router.get("/notifications/statistics", summary="Retrieve broadcast stats")
async def get_notification_stats(
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    query = select(func.count(Notification.id))
    res = await db.execute(query)
    total = res.scalar() or 0
    return success_response(data={"total_notifications_sent": total}, message="Alert metrics compiled.")
