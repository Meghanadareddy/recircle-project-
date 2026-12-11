import urllib.parse

from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db, require_factory
from app.core.responses import paginated_response, success_response
from app.models.user import User
from app.schemas.waste import (
    ImageReorderRequest,
    ListingStatusUpdate,
    WasteListingCreate,
    WasteListingDetailsResponseData,
    WasteListingSummary,
    WasteListingUpdate,
)
from app.services.waste_service import WasteService

router = APIRouter(prefix="/waste", tags=["Recyclable Waste Listing Operations"])

# ==========================================
# 1. User Waste Listing APIs
# ==========================================
@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    summary="Create a new recyclable waste listing (starts in draft)"
)
@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
    summary="Create a new recyclable waste listing (starts in draft)"
)
async def create_listing(
    payload: WasteListingCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listing = await service.create_listing(current_user.id, payload)
    data = WasteListingDetailsResponseData.model_validate(listing)
    return success_response(
        data=data.model_dump(),
        message="Waste listing created successfully in draft.",
        status_code=status.HTTP_201_CREATED
    )

@router.get(
    "",
    status_code=status.HTTP_200_OK,
    summary="Search and filter waste listings"
)
@router.get(
    "/",
    status_code=status.HTTP_200_OK,
    summary="Search and filter waste listings"
)
async def search_all_listings(
    status: str | None = Query(None),
    category_id: int | None = Query(None),
    city: str | None = Query(None),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    target_status = status
    if status and status.upper() in ["AVAILABLE", "ACTIVE"]:
        target_status = "active"

    listings, total = await service.search_listings(
        status=target_status,
        category_id=category_id,
        city=city,
        limit=limit,
        offset=offset
    )

    summaries = []
    for listing in listings:
        summary = WasteListingSummary(
            id=listing.id,
            title=listing.title,
            description=listing.description,
            quantity_kg=listing.quantity_kg,
            quantity_unit=listing.quantity_unit,
            status=listing.status,
            pickup_address=listing.pickup_address,
            pickup_city=listing.pickup_city,
            pickup_state=getattr(listing, "pickup_state", None),
            pickup_pincode=getattr(listing, "pickup_pincode", None),
            pickup_latitude=listing.pickup_latitude,
            pickup_longitude=listing.pickup_longitude,
            preferred_pickup_date=listing.preferred_pickup_date,
            preferred_time_slot=listing.preferred_time_slot,
            notes=listing.notes,
            images=listing.images,
            created_at=listing.created_at,
            category_name=listing.category.name if listing.category else "Recyclable"
        )
        summaries.append(summary.model_dump(mode='json'))

    return paginated_response(
        data=summaries,
        total=total,
        limit=limit,
        offset=offset,
        message="Waste listings retrieved."
    )

@router.get(
    "/available",
    status_code=status.HTTP_200_OK,
    summary="Browse all available waste listings"
)
async def get_available(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listings, total = await service.search_listings(
        status="active,published,created,draft,requested",
        limit=limit,
        offset=offset
    )
    
    summaries = []
    for listing in listings:
        summary = WasteListingSummary(
            id=listing.id,
            title=listing.title,
            description=listing.description,
            quantity_kg=listing.quantity_kg,
            quantity_unit=listing.quantity_unit,
            status=listing.status,
            pickup_address=listing.pickup_address,
            pickup_city=listing.pickup_city,
            pickup_state=getattr(listing, "pickup_state", None),
            pickup_pincode=getattr(listing, "pickup_pincode", None),
            pickup_latitude=listing.pickup_latitude,
            pickup_longitude=listing.pickup_longitude,
            preferred_pickup_date=listing.preferred_pickup_date,
            preferred_time_slot=listing.preferred_time_slot,
            notes=listing.notes,
            images=listing.images,
            created_at=listing.created_at,
            category_name=listing.category.name if listing.category else "Recyclable"
        )
        summaries.append(summary.model_dump(mode='json'))
        
    return paginated_response(
        data=summaries,
        total=total,
        limit=limit,
        offset=offset,
        message="Available listings retrieved."
    )

@router.get(
    "/my-listings",
    status_code=status.HTTP_200_OK,
    summary="Retrieve authenticated user's waste listings"
)
async def get_my_listings(
    status: str | None = Query(None),
    category_id: int | None = Query(None),
    city: str | None = Query(None),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listings, total = await service.search_listings(
        user_id=current_user.id,
        status=status,
        category_id=category_id,
        city=city,
        limit=limit,
        offset=offset
    )

    summaries = []
    for listing in listings:
        summary = WasteListingSummary(
            id=listing.id,
            title=listing.title,
            description=listing.description,
            quantity_kg=listing.quantity_kg,
            quantity_unit=listing.quantity_unit,
            status=listing.status,
            pickup_address=listing.pickup_address,
            pickup_city=listing.pickup_city,
            pickup_state=getattr(listing, "pickup_state", None),
            pickup_pincode=getattr(listing, "pickup_pincode", None),
            pickup_latitude=listing.pickup_latitude,
            pickup_longitude=listing.pickup_longitude,
            preferred_pickup_date=listing.preferred_pickup_date,
            preferred_time_slot=listing.preferred_time_slot,
            notes=listing.notes,
            images=listing.images,
            created_at=listing.created_at,
            category_name=listing.category.name if listing.category else "Recyclable"
        )
        summaries.append(summary.model_dump(mode='json'))

    return paginated_response(
        data=summaries,
        total=total,
        limit=limit,
        offset=offset,
        message="User waste listings retrieved."
    )

@router.get(
    "/{listing_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve waste listing details"
)
async def get_listing(listing_id: int, db: AsyncSession = Depends(get_db)):
    service = WasteService(db)
    listing = await service.get_listing(listing_id)
    data = WasteListingDetailsResponseData.model_validate(listing)
    return success_response(
        data=data.model_dump(),
        message="Waste listing details retrieved."
    )

@router.put(
    "/{listing_id}",
    status_code=status.HTTP_200_OK,
    summary="Update an existing listing"
)
async def update_listing(
    listing_id: int,
    payload: WasteListingUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listing = await service.update_listing(listing_id, current_user.id, payload)
    data = WasteListingDetailsResponseData.model_validate(listing)
    return success_response(
        data=data.model_dump(),
        message="Waste listing updated successfully."
    )

@router.delete(
    "/{listing_id}",
    status_code=status.HTTP_200_OK,
    summary="Soft delete or cancel a listing"
)
@router.post(
    "/{listing_id}/cancel",
    status_code=status.HTTP_200_OK,
    summary="Cancel a waste listing (alias endpoint)"
)
async def delete_listing(
    listing_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listing = await service.get_listing(listing_id)
    if listing.status == "draft":
        await service.delete_listing(listing_id, current_user.id)
        return success_response(message="Waste listing deleted successfully.")
    else:
        await service.cancel_listing(listing_id, current_user.id)
        return success_response(message="Waste listing cancelled successfully.")

@router.patch(
    "/{listing_id}/status",
    status_code=status.HTTP_200_OK,
    summary="Update listing status where permitted"
)
async def update_listing_status(
    listing_id: int,
    payload: ListingStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listing = await service.update_status(listing_id, current_user.id, payload)
    data = WasteListingDetailsResponseData.model_validate(listing)
    return success_response(
        data=data.model_dump(),
        message="Listing status updated."
    )

# ==========================================
# 2. Image Management APIs
# ==========================================
@router.post(
    "/{listing_id}/images",
    status_code=status.HTTP_200_OK,
    summary="Upload one or more listing images (Maximum 5)"
)
async def upload_images(
    listing_id: int,
    files: list[UploadFile] = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Validate MIME types
    for file in files:
        if not file.content_type or not file.content_type.startswith("image/"):
            from app.core.exceptions import AppException
            raise AppException(
                code="INVALID_MIME_TYPE",
                message="Only image files are permitted.",
                status_code=status.HTTP_400_BAD_REQUEST
            )
            
    service = WasteService(db)
    listing = await service.upload_images(listing_id, current_user.id, files)
    data = WasteListingDetailsResponseData.model_validate(listing)
    return success_response(
        data=data.model_dump(),
        message="Images attached successfully to listing."
    )

@router.delete(
    "/{listing_id}/images/{image_id}",
    status_code=status.HTTP_200_OK,
    summary="Remove a listing image"
)
async def remove_image(
    listing_id: int,
    image_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listing = await service.get_listing(listing_id)
    
    # Try resolving image_id as index first, else as url substring match
    target_url = None
    try:
        idx = int(image_id)
        if 0 <= idx < len(listing.images):
            target_url = listing.images[idx]
    except ValueError:
        # Resolve by URL decoding substring match
        decoded_id = urllib.parse.unquote(image_id)
        for url in listing.images:
            if decoded_id in url or image_id in url:
                target_url = url
                break
                
    if not target_url:
        from app.core.exceptions import NotFoundException
        raise NotFoundException(message="Selected image not found on listing.")

    await service.remove_image(listing_id, current_user.id, target_url)
    return success_response(message="Image removed successfully.")

@router.patch(
    "/{listing_id}/images/reorder",
    status_code=status.HTTP_200_OK,
    summary="Reorder listing images"
)
async def reorder_images(
    listing_id: int,
    payload: ImageReorderRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listing = await service.reorder_images(listing_id, current_user.id, payload)
    data = WasteListingDetailsResponseData.model_validate(listing)
    return success_response(data=data.model_dump(), message="Listing images reordered.")

# ==========================================
# 3. Factory Discovery APIs
# ==========================================
@router.get(
    "/available",
    status_code=status.HTTP_200_OK,
    summary="Browse all available waste listings"
)
async def get_available(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listings, total = await service.search_listings(
        status="active",
        limit=limit,
        offset=offset
    )
    
    summaries = []
    for listing in listings:
        summary = WasteListingSummary(
            id=listing.id,
            title=listing.title,
            quantity_kg=listing.quantity_kg,
            quantity_unit=listing.quantity_unit,
            status=listing.status,
            pickup_city=listing.pickup_city,
            images=listing.images,
            created_at=listing.created_at,
            category_name=listing.category.name
        )
        summaries.append(summary.model_dump(mode='json'))
        
    return paginated_response(
        data=summaries,
        total=total,
        limit=limit,
        offset=offset,
        message="Available listings retrieved."
    )

@router.get(
    "/nearby",
    status_code=status.HTTP_200_OK,
    summary="Retrieve nearby listings based on factory location"
)
async def get_nearby(
    radius_km: float = Query(50.0, description="Search radius in kilometers"),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listings, total = await service.get_nearby_listings(current_factory, radius_km, limit, offset)
    
    summaries = []
    for listing in listings:
        distance = getattr(listing, "transient_distance", None)
        summary = WasteListingSummary(
            id=listing.id,
            title=listing.title,
            quantity_kg=listing.quantity_kg,
            quantity_unit=listing.quantity_unit,
            status=listing.status,
            pickup_city=listing.pickup_city,
            images=listing.images,
            created_at=listing.created_at,
            category_name=listing.category.name,
            distance_km=distance
        )
        summaries.append(summary.model_dump(mode='json'))
        
    return paginated_response(
        data=summaries,
        total=total,
        limit=limit,
        offset=offset,
        message="Nearby listings retrieved."
    )

@router.get(
    "/recommended",
    status_code=status.HTTP_200_OK,
    summary="Retrieve AI-ready recommended listings"
)
async def get_recommended(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    listings, total = await service.get_recommended_listings(current_factory, limit, offset)
    
    summaries = []
    for listing in listings:
        summary = WasteListingSummary(
            id=listing.id,
            title=listing.title,
            quantity_kg=listing.quantity_kg,
            quantity_unit=listing.quantity_unit,
            status=listing.status,
            pickup_city=listing.pickup_city,
            images=listing.images,
            created_at=listing.created_at,
            category_name=listing.category.name
        )
        summaries.append(summary.model_dump(mode='json'))
        
    return paginated_response(
        data=summaries,
        total=total,
        limit=limit,
        offset=offset,
        message="Recommended listings retrieved."
    )

@router.get(
    "/map",
    status_code=status.HTTP_200_OK,
    summary="Retrieve listings optimized for map visualization"
)
async def get_map_listings(
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = WasteService(db)
    # Fetch top 100 active listings for map
    listings, _ = await service.search_listings(status="active", limit=100)
    
    data = [
        {
            "id": item.id,
            "title": item.title,
            "latitude": float(item.pickup_latitude),
            "longitude": float(item.pickup_longitude),
            "quantity_kg": float(item.quantity_kg),
            "status": item.status
        } for item in listings
    ]
    return success_response(data=data, message="Map listings retrieved.")
