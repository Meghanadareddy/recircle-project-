from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, require_factory
from app.core.exceptions import NotFoundException
from app.core.responses import paginated_response, success_response
from app.models.user import User
from app.schemas.factory import (
    CategoriesUpdatePayload,
    DriverCreate,
    DriverResponseData,
    DriverUpdate,
    FactoryDetailsResponseData,
    FactoryRegistration,
    FactoryReviewResponseData,
    FactoryReviewSubmit,
    FactorySummary,
    FactoryUpdate,
    StatusUpdatePayload,
    WasteCategorySummary,
)
from app.services.factory_service import FactoryService

router = APIRouter(prefix="/factories", tags=["Recycling Processing Factories Management"])

# ==========================================
# 1. Factory Discovery APIs
# ==========================================
@router.get(
    "",
    status_code=status.HTTP_200_OK,
    summary="Search and discover recycling factories"
)
async def list_factories(
    search: str | None = Query(None, description="Search query string"),
    category_id: int | None = Query(None, alias="category", description="Filter by category ID"),
    city: str | None = Query(None, description="Filter by city name"),
    state: str | None = Query(None, description="Filter by state name"),
    pincode: str | None = Query(None, description="Filter by pincode"),
    min_rating: float | None = Query(None, alias="rating", description="Filter by minimum rating"),
    is_verified: bool | None = Query(None, alias="verified", description="Filter by verification status"),
    user_lat: float | None = Query(None, alias="lat", description="Latitude coordinate"),
    user_lng: float | None = Query(None, alias="lng", description="Longitude coordinate"),
    radius_km: float | None = Query(None, alias="radius", description="Radius in km"),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factories, total = await service.search_factories(
        search=search,
        category_id=category_id,
        city=city,
        state=state,
        pincode=pincode,
        min_rating=min_rating,
        is_verified=is_verified,
        user_lat=user_lat,
        user_lng=user_lng,
        radius_km=radius_km,
        limit=limit,
        offset=offset
    )
    
    summaries = []
    for f in factories:
        categories_data = [WasteCategorySummary.model_validate(cat) for cat in f.accepted_categories]
        distance = getattr(f, "transient_distance", None)
        summary = FactorySummary(
            id=f.id,
            name=f.name,
            logo_url=f.logo_url,
            address=f.address,
            latitude=f.latitude,
            longitude=f.longitude,
            city=f.city,
            state=f.state,
            contact_phone=f.contact_phone,
            contact_email=f.contact_email,
            phone=f.contact_phone,
            email=f.contact_email,
            rating=f.rating,
            total_reviews=f.total_reviews,
            is_verified=f.is_verified,
            distance_km=distance,
            accepted_categories=categories_data
        )
        summaries.append(summary.model_dump())

    return paginated_response(data=summaries, total=total, limit=limit, offset=offset, message="Factories loaded.")

@router.get(
    "/search",
    summary="Advanced search, filter, and page factory listings"
)
async def search_factories(
    search: str | None = Query(None, description="Search text query"),
    category_id: int | None = Query(None, alias="category", description="Filter by accepted category ID"),
    city: str | None = Query(None, description="Filter by city name"),
    state: str | None = Query(None, description="Filter by state name"),
    pincode: str | None = Query(None, description="Filter by pincode"),
    min_rating: float | None = Query(None, alias="rating", description="Filter by minimum rating"),
    is_verified: bool | None = Query(None, alias="verified", description="Filter by verification status"),
    user_lat: float | None = Query(None, alias="lat", description="Latitude proximity coordinate"),
    user_lng: float | None = Query(None, alias="lng", description="Longitude proximity coordinate"),
    radius_km: float | None = Query(None, alias="radius", description="Proximity search radius"),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factories, total = await service.search_factories(
        search=search,
        category_id=category_id,
        city=city,
        state=state,
        pincode=pincode,
        min_rating=min_rating,
        is_verified=is_verified,
        user_lat=user_lat,
        user_lng=user_lng,
        radius_km=radius_km,
        limit=limit,
        offset=offset
    )

    summaries = []
    for f in factories:
        categories_data = [WasteCategorySummary.model_validate(cat) for cat in f.accepted_categories]
        distance = getattr(f, "transient_distance", None)
        summary = FactorySummary(
            id=f.id,
            name=f.name,
            logo_url=f.logo_url,
            address=f.address,
            latitude=f.latitude,
            longitude=f.longitude,
            city=f.city,
            state=f.state,
            contact_phone=f.contact_phone,
            contact_email=f.contact_email,
            phone=f.contact_phone,
            email=f.contact_email,
            rating=f.rating,
            total_reviews=f.total_reviews,
            is_verified=f.is_verified,
            distance_km=distance,
            accepted_categories=categories_data
        )
        summaries.append(summary.model_dump())

    return paginated_response(data=summaries, total=total, limit=limit, offset=offset, message="Advanced search completed.")

@router.get(
    "/nearby",
    status_code=status.HTTP_200_OK,
    summary="Retrieve nearby verified factories"
)
async def get_nearby(
    user_lat: float = Query(..., description="Latitude coordinate"),
    user_lng: float = Query(..., description="Longitude coordinate"),
    radius_km: float = Query(50.0, description="Radius in km"),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    # Search verified closest factories within radius
    factories, total = await service.search_factories(
        is_verified=True,
        user_lat=user_lat,
        user_lng=user_lng,
        radius_km=radius_km,
        limit=limit,
        offset=offset
    )
    summaries = []
    for f in factories:
        categories_data = [WasteCategorySummary.model_validate(cat) for cat in f.accepted_categories]
        distance = getattr(f, "transient_distance", None)
        summary = FactorySummary(
            id=f.id,
            name=f.name,
            logo_url=f.logo_url,
            address=f.address,
            latitude=f.latitude,
            longitude=f.longitude,
            city=f.city,
            state=f.state,
            contact_phone=f.contact_phone,
            contact_email=f.contact_email,
            phone=f.contact_phone,
            email=f.contact_email,
            rating=f.rating,
            total_reviews=f.total_reviews,
            is_verified=f.is_verified,
            distance_km=distance,
            accepted_categories=categories_data
        )
        summaries.append(summary.model_dump())

    return paginated_response(data=summaries, total=total, limit=limit, offset=offset, message="Nearby verified factories loaded.")

@router.get(
    "/featured",
    status_code=status.HTTP_200_OK,
    summary="Retrieve featured recycling partners (Public)"
)
async def get_featured(
    limit: int = Query(5, ge=1, le=20),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    # Featured returns verified top rated factories
    factories, total = await service.search_factories(
        is_verified=True,
        min_rating=4.0,
        limit=limit
    )
    summaries = []
    for f in factories:
        categories_data = [WasteCategorySummary.model_validate(cat) for cat in f.accepted_categories]
        summary = FactorySummary(
            id=f.id,
            name=f.name,
            logo_url=f.logo_url,
            city=f.city,
            state=f.state,
            rating=f.rating,
            total_reviews=f.total_reviews,
            is_verified=f.is_verified,
            accepted_categories=categories_data
        )
        summaries.append(summary.model_dump())
    return success_response(data=summaries, message="Featured factories loaded.")

@router.get(
    "/verified",
    status_code=status.HTTP_200_OK,
    summary="Retrieve verified factories (Public)"
)
async def get_verified(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factories, total = await service.search_factories(
        is_verified=True,
        limit=limit,
        offset=offset
    )
    summaries = []
    for f in factories:
        categories_data = [WasteCategorySummary.model_validate(cat) for cat in f.accepted_categories]
        summary = FactorySummary(
            id=f.id,
            name=f.name,
            logo_url=f.logo_url,
            city=f.city,
            state=f.state,
            rating=f.rating,
            total_reviews=f.total_reviews,
            is_verified=f.is_verified,
            accepted_categories=categories_data
        )
        summaries.append(summary.model_dump())
    return paginated_response(data=summaries, total=total, limit=limit, offset=offset, message="Verified factories loaded.")

async def _get_or_create_user_factory(user: User, db: AsyncSession):
    from app.repositories.factory_repository import FactoryRepository
    from app.models.factory import Factory
    from app.models.driver import Driver
    from app.models.waste_category import WasteCategory
    from decimal import Decimal

    repo = FactoryRepository(db)
    factory = await repo.get_factory_by_user_id(user.id)
    if not factory:
        cats_res = await db.execute(select(WasteCategory).where(WasteCategory.is_active == True))
        active_cats = list(cats_res.scalars().all())

        fac_name = getattr(user, "factory_name", None) or f"{user.name} Eco Recycling Hub"
        fac_addr = user.address or "Plot 9, SIDCO Industrial Estate, Thirumazhisai, Chennai"
        fac_city = getattr(user, "city", None) or "Thirumazhisai, Chennai"
        fac_state = getattr(user, "state", None) or "Tamil Nadu"
        fac_pincode = getattr(user, "pincode", None) or "600124"
        fac_lat = user.latitude if user.latitude is not None else Decimal("13.0492")
        fac_lng = user.longitude if user.longitude is not None else Decimal("80.0542")

        factory = Factory(
            user_id=user.id,
            name=fac_name,
            description=f"Verified circular economy processing facility operated by {user.name}.",
            address=fac_addr,
            city=fac_city,
            state=fac_state,
            pincode=fac_pincode,
            latitude=fac_lat,
            longitude=fac_lng,
            contact_email=user.email,
            contact_phone=user.phone or "+919876543210",
            operating_hours={"mon": "08:00-20:00", "sat": "09:00-18:00"},
            rating=Decimal("4.85"),
            total_reviews=24,
            is_verified=True,
            is_active=True,
            accepted_categories=active_cats,
        )
        db.add(factory)
        await db.flush()

        # Seed default fleet drivers so Assign Driver and Pickup Management work immediately
        db.add_all([
            Driver(
                factory_id=factory.id,
                name="Karthik Raja",
                phone="+919840112233",
                vehicle_number="TN-09-EC-4102",
                vehicle_type="1.5T EV Truck",
                is_available=True,
                is_active=True,
            ),
            Driver(
                factory_id=factory.id,
                name="Suresh Babu",
                phone="+919840445566",
                vehicle_number="TN-12-RC-8821",
                vehicle_type="Mini Tipper",
                is_available=True,
                is_active=True,
            ),
        ])
        await db.commit()
        factory = await repo.get_factory_by_id(factory.id)
    return factory

# ==========================================
# 1.5. Current User Factory (/me) APIs
# ==========================================
@router.get(
    "/me/dashboard",
    status_code=status.HTTP_200_OK,
    summary="Retrieve current user's factory operational dashboard"
)
async def get_my_factory_dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await _get_or_create_user_factory(current_user, db)
    data = await service.get_dashboard_metrics(factory.id, current_user.id)
    return success_response(data=data, message="Dashboard operational metrics loaded.")

@router.get(
    "/me/analytics",
    status_code=status.HTTP_200_OK,
    summary="Retrieve current user's factory trends analytics"
)
async def get_my_factory_analytics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await _get_or_create_user_factory(current_user, db)
    data = await service.get_analytics_metrics(factory.id)
    return success_response(data=data, message="Factory trends analytics compiled.")

@router.get(
    "/me/statistics",
    status_code=status.HTTP_200_OK,
    summary="Retrieve current user's factory operational statistics"
)
async def get_my_factory_statistics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await _get_or_create_user_factory(current_user, db)
    data = await service.get_statistics(factory.id)
    return success_response(data=data, message="Operational statistics compiled.")

@router.get(
    "/me/performance",
    status_code=status.HTTP_200_OK,
    summary="Retrieve current user's factory performance metrics"
)
async def get_my_factory_performance(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await _get_or_create_user_factory(current_user, db)
    data = await service.get_performance_stats(factory.id)
    return success_response(data=data, message="Recycling performance metrics loaded.")

@router.get(
    "/me",
    summary="Get current user's registered factory profile"
)
async def get_my_factory_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    factory = await _get_or_create_user_factory(current_user, db)
    
    # Dynamically sync contact email and phone from logged in factory user
    dirty = False
    if current_user.email and factory.contact_email != current_user.email:
        factory.contact_email = current_user.email
        dirty = True
    if current_user.phone and factory.contact_phone != current_user.phone:
        factory.contact_phone = current_user.phone
        dirty = True
    if dirty:
        db.add(factory)
        await db.commit()
        await db.refresh(factory)

    categories_data = [WasteCategorySummary.model_validate(cat) for cat in factory.accepted_categories]
    data = FactoryDetailsResponseData.model_validate(factory)
    data.accepted_categories = categories_data
    return success_response(data=data.model_dump(), message="Factory profile retrieved.")

@router.put(
    "/me",
    summary="Update current user's registered factory profile details"
)
async def update_my_factory_profile(
    payload: FactoryUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await _get_or_create_user_factory(current_user, db)
    updated_factory = await service.update_factory(factory.id, payload, current_user.id)
    categories_data = [WasteCategorySummary.model_validate(cat) for cat in updated_factory.accepted_categories]
    data = FactoryDetailsResponseData.model_validate(updated_factory)
    data.accepted_categories = categories_data
    return success_response(data=data.model_dump(), message="Factory profile updated successfully.")

@router.get(
    "/{factory_id}",
    summary="Get full details of a specific factory processing center"
)
async def get_factory(
    factory_id: int,
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await service.get_factory_details(factory_id)
    
    categories_data = [WasteCategorySummary.model_validate(cat) for cat in factory.accepted_categories]
    data = FactoryDetailsResponseData.model_validate(factory)
    data.accepted_categories = categories_data

    return success_response(data=data.model_dump(), message="Factory details retrieved.")

# ==========================================
# 2. Profile Management APIs
# ==========================================
@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Register a new recycling factory center"
)
async def register_factory(
    payload: FactoryRegistration,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await service.register_factory(current_user.id, payload)
    
    categories_data = [WasteCategorySummary.model_validate(cat) for cat in factory.accepted_categories]
    data = FactoryDetailsResponseData.model_validate(factory)
    data.accepted_categories = categories_data
    
    return success_response(
        data=data.model_dump(),
        message="Factory registered successfully.",
        status_code=status.HTTP_201_CREATED
    )

@router.put(
    "/{factory_id}",
    summary="Update factory details (Owner only)"
)
async def update_factory(
    factory_id: int,
    payload: FactoryUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await service.update_factory(factory_id, current_user.id, payload)
    
    categories_data = [WasteCategorySummary.model_validate(cat) for cat in factory.accepted_categories]
    data = FactoryDetailsResponseData.model_validate(factory)
    data.accepted_categories = categories_data

    return success_response(data=data.model_dump(), message="Factory details updated successfully.")

@router.patch(
    "/{factory_id}/status",
    status_code=status.HTTP_200_OK,
    summary="Update operational active status (Owner only)"
)
async def update_status(
    factory_id: int,
    payload: StatusUpdatePayload,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await service.update_operational_status(factory_id, current_user.id, payload.is_active)
    data = FactoryDetailsResponseData.model_validate(factory)
    return success_response(data=data.model_dump(), message="Operational status updated.")

@router.post(
    "/{factory_id}/logo",
    summary="Upload logo image file for the factory center (Owner only)"
)
async def upload_logo(
    factory_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    new_logo_url = await service.upload_logo(factory_id, current_user.id, file)
    return success_response(data={"logo_url": new_logo_url}, message="Factory logo uploaded successfully.")

@router.delete(
    "/{factory_id}/logo",
    status_code=status.HTTP_200_OK,
    summary="Remove logo image file (Owner only)"
)
async def remove_logo(
    factory_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    await service.delete_logo(factory_id, current_user.id)
    return success_response(message="Factory logo removed.")

# ==========================================
# 3. Factory Analytics APIs
# ==========================================
# (/me/dashboard and /me/analytics are defined in section 1.5 above)

@router.get(
    "/{factory_id}/dashboard",
    status_code=status.HTTP_200_OK,
    summary="Retrieve factory operational dashboard (Owner only)"
)
async def get_dashboard(
    factory_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    data = await service.get_dashboard_metrics(factory_id, current_user.id)
    return success_response(data=data, message="Dashboard operational metrics loaded.")

@router.get(
    "/{factory_id}/analytics",
    status_code=status.HTTP_200_OK,
    summary="Retrieve comprehensive trends analytics"
)
async def get_analytics(
    factory_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    data = await service.get_analytics_metrics(factory_id)
    return success_response(data=data, message="Factory trends analytics compiled.")

@router.get(
    "/{factory_id}/statistics",
    status_code=status.HTTP_200_OK,
    summary="Retrieve operational success/rejection statistics"
)
async def get_statistics(
    factory_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    data = await service.get_statistics(factory_id)
    return success_response(data=data, message="Operational statistics compiled.")

@router.get(
    "/{factory_id}/performance",
    status_code=status.HTTP_200_OK,
    summary="Retrieve performance speed response metrics"
)
async def get_performance(
    factory_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    data = await service.get_performance_stats(factory_id)
    return success_response(data=data, message="Recycling performance metrics loaded.")

# ==========================================
# 4. Factory Reviews APIs
# ==========================================
@router.get(
    "/{factory_id}/reviews",
    status_code=status.HTTP_200_OK,
    summary="Retrieve factory customer reviews (Public)"
)
async def get_reviews(
    factory_id: int,
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    records, total = await service.list_reviews(factory_id, limit, offset)
    data = [FactoryReviewResponseData.model_validate(r).model_dump() for r in records]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Reviews loaded.")

@router.post(
    "/{factory_id}/reviews",
    status_code=status.HTTP_201_CREATED,
    summary="Submit feedback review after completed pickup"
)
async def submit_review(
    factory_id: int,
    payload: FactoryReviewSubmit,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    record = await service.submit_review(factory_id, current_user.id, payload)
    data = FactoryReviewResponseData.model_validate(record)
    return success_response(data=data.model_dump(), message="Feedback review submitted successfully.", status_code=status.HTTP_201_CREATED)

@router.put(
    "/reviews/{review_id}",
    status_code=status.HTTP_200_OK,
    summary="Update feedback review rating (Author only)"
)
async def update_review(
    review_id: int,
    payload: FactoryReviewSubmit,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    record = await service.update_review(review_id, current_user.id, payload.rating, payload.comment)
    data = FactoryReviewResponseData.model_validate(record)
    return success_response(data=data.model_dump(), message="Feedback review updated.")

@router.delete(
    "/reviews/{review_id}",
    status_code=status.HTTP_200_OK,
    summary="Remove feedback review (Author or Admin only)"
)
async def delete_review(
    review_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    await service.delete_review(review_id, current_user)
    return success_response(message="Feedback review deleted successfully.")

# ==========================================
# 5. Factory Waste Categories APIs
# ==========================================
@router.get(
    "/{factory_id}/categories",
    status_code=status.HTTP_200_OK,
    summary="Retrieve accepted waste categories list (Public)"
)
async def get_categories(
    factory_id: int,
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    categories = await service.get_accepted_categories(factory_id)
    data = [WasteCategorySummary.model_validate(c).model_dump() for c in categories]
    return success_response(data=data, message="Accepted categories retrieved.")

@router.put(
    "/{factory_id}/categories",
    status_code=status.HTTP_200_OK,
    summary="Update accepted waste categories list (Owner only)"
)
async def update_categories(
    factory_id: int,
    payload: CategoriesUpdatePayload,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    factory = await service.update_accepted_categories(factory_id, current_user.id, payload.category_ids)
    categories = factory.accepted_categories
    data = [WasteCategorySummary.model_validate(c).model_dump() for c in categories]
    return success_response(data=data, message="Accepted waste categories updated.")

# ==========================================
# 6. Factory Operations APIs
# ==========================================
@router.get(
    "/{factory_id}/pickups",
    status_code=status.HTTP_200_OK,
    summary="Retrieve factory pickup history (Owner only)"
)
async def get_pickups(
    factory_id: int,
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    pickups, total = await service.get_factory_pickups(factory_id, current_user.id, limit, offset)
    data = [
        {
            "id": p.id,
            "waste_listing_id": p.waste_listing_id,
            "status": p.status,
            "offered_price": float(p.offered_price) if p.offered_price is not None else None,
            "actual_weight_kg": float(p.actual_weight_kg) if p.actual_weight_kg is not None else None,
            "completed_at": p.completed_at.isoformat() if p.completed_at else None
        } for p in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Pickup request logs loaded.")

@router.get(
    "/{factory_id}/processing",
    status_code=status.HTTP_200_OK,
    summary="Retrieve waste processing history (Owner only)"
)
async def get_processing(
    factory_id: int,
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = FactoryService(db)
    processing, total = await service.get_factory_processing(factory_id, current_user.id, limit, offset)
    data = [
        {
            "id": p.id,
            "pickup_request_id": p.pickup_request_id,
            "stage": p.stage,
            "note": p.note,
            "created_at": p.created_at.isoformat()
        } for p in processing
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Processing records loaded.")

@router.get(
    "/{factory_id}/employees",
    status_code=status.HTTP_200_OK,
    summary="Retrieve factory employees list"
)
async def get_employees(
    factory_id: int,
    current_user: User = Depends(get_current_user)
):
    # Stub response for future expansion
    return success_response(data=[], message="Employee lists loaded (Stub).")

@router.get(
    "/{factory_id}/certifications",
    status_code=status.HTTP_200_OK,
    summary="Retrieve factory certifications list (Public)"
)
async def get_certifications(
    factory_id: int
):
    # Stub response for certifications
    stubs = [
        {
            "id": "iso-9001",
            "name": "ISO 9001:2015 Quality Management",
            "issuer": "TUV India",
            "valid_until": "2028-12-31"
        },
        {
            "id": "iso-14001",
            "name": "ISO 14001:2015 Environmental Management",
            "issuer": "TUV India",
            "valid_until": "2028-12-31"
        }
    ]
    return success_response(data=stubs, message="Certifications loaded.")

# ==========================================
# 7. Driver Management APIs
# ==========================================
@router.get(
    "/me/drivers",
    status_code=status.HTTP_200_OK,
    summary="Retrieve current factory's drivers list"
)
async def get_my_drivers(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    factory = await _get_or_create_user_factory(current_user, db)
    from sqlalchemy import select
    from app.models.driver import Driver
    stmt = select(Driver).where(Driver.factory_id == factory.id, Driver.is_active == True)
    res = await db.execute(stmt)
    drivers = res.scalars().all()
    data = [DriverResponseData.model_validate(d).model_dump() for d in drivers]
    return success_response(data=data, message="Drivers list loaded successfully.")

@router.post(
    "/me/drivers",
    status_code=status.HTTP_201_CREATED,
    summary="Register a new driver for current factory"
)
async def add_my_driver(
    payload: DriverCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    factory = await _get_or_create_user_factory(current_user, db)
    from app.models.driver import Driver
    driver = Driver(
        factory_id=factory.id,
        name=payload.name,
        phone=payload.phone,
        vehicle_number=payload.vehicle_number,
        vehicle_type=payload.vehicle_type,
        is_available=True,
        is_active=True
    )
    db.add(driver)
    await db.commit()
    await db.refresh(driver)
    data = DriverResponseData.model_validate(driver)
    return success_response(data=data.model_dump(), message="Driver added successfully.", status_code=status.HTTP_201_CREATED)

@router.get(
    "/{factory_id}/drivers",
    status_code=status.HTTP_200_OK,
    summary="Retrieve drivers list for specific factory"
)
async def get_factory_drivers(
    factory_id: int,
    db: AsyncSession = Depends(get_db)
):
    from sqlalchemy import select
    from app.models.driver import Driver
    stmt = select(Driver).where(Driver.factory_id == factory_id, Driver.is_active == True)
    res = await db.execute(stmt)
    drivers = res.scalars().all()
    data = [DriverResponseData.model_validate(d).model_dump() for d in drivers]
    return success_response(data=data, message="Drivers list loaded successfully.")

