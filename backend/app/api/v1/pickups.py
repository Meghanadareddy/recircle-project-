
from fastapi import APIRouter, Body, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_optional_current_user, get_db, require_admin, require_factory
from app.core.responses import paginated_response, success_response
from app.models.user import User
from app.schemas.pickup import (
    DriverAssignPayload,
    GPSUpdatePayload,
    PickupCompletionPayload,
    PickupRequestCreate,
    PickupRequestDetailsData,
    PickupSchedulePayload,
    PickupSummary,
    ProcessingStatusCreate,
    ProcessingStatusResponseData,
    RejectPickupPayload,
)
from app.services.pickup_service import PickupService

router = APIRouter(prefix="/pickups", tags=["Pickup Logistics & Lifecycle Management"])

@router.get(
    "/route",
    status_code=status.HTTP_200_OK,
    summary="Proxy OSRM driving route request server-to-server"
)
async def get_osrm_route(
    waypoints: str = Query(..., description="Semicolon separated list of lng,lat pairs")
):
    """
    Fetches leg-by-leg OSRM driving route coordinates server-to-server.
    Bypasses browser CORS and AdBlocker restrictions.
    """
    import httpx
    parts = waypoints.split(";")
    if len(parts) < 2:
        return success_response(data=[], message="Invalid waypoints")

    all_coordinates = []
    total_distance_m = 0.0
    total_duration_s = 0.0
    legs_info = []
    async with httpx.AsyncClient(timeout=10.0) as client:
        for i in range(len(parts) - 1):
            start = parts[i]
            end = parts[i + 1]
            osrm_url = f"https://router.project-osrm.org/route/v1/driving/{start};{end}?overview=full&geometries=geojson"
            try:
                resp = await client.get(osrm_url)
                res_data = resp.json()
                if res_data.get("code") == "Ok" and res_data.get("routes"):
                    route = res_data["routes"][0]
                    leg_coords = route["geometry"]["coordinates"]
                    leg_dist = route.get("distance", 0)
                    leg_dur = route.get("duration", 0)
                    total_distance_m += leg_dist
                    total_duration_s += leg_dur
                    legs_info.append({"from": start, "to": end, "distance_km": round(leg_dist / 1000, 1), "duration_min": round(leg_dur / 60, 1)})
                    if i == 0:
                        all_coordinates.extend(leg_coords)
                    else:
                        all_coordinates.extend(leg_coords[1:])
                else:
                    p1 = [float(c) for c in start.split(",")]
                    p2 = [float(c) for c in end.split(",")]
                    all_coordinates.extend([p1, p2])
            except Exception:
                p1 = [float(c) for c in start.split(",")]
                p2 = [float(c) for c in end.split(",")]
                all_coordinates.extend([p1, p2])

    return success_response(data={
        "coordinates": all_coordinates,
        "distance_km": round(total_distance_m / 1000, 1),
        "duration_min": round(total_duration_s / 60, 1),
        "legs": legs_info,
    }, message="Driving route loaded.")

# ==========================================
# 1. Operational Dashboards & History Filters
# ==========================================
@router.get(
    "/dashboard",
    status_code=status.HTTP_200_OK,
    summary="Retrieve pickup dashboard and operational summary (Factory only)"
)
async def get_dashboard(
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    data = await service.get_pickup_dashboard(current_factory)
    return success_response(data=data, message="Factory operational dashboard statistics loaded.")

@router.get(
    "/history",
    status_code=status.HTTP_200_OK,
    summary="Retrieve complete pickups history log"
)
async def get_history(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    # Check caller role to filter
    user_id = current_user.id if current_user.role == "user" else None
    
    pickups, total = await service.search_pickups(
        user_id=user_id,
        status="completed",
        limit=limit,
        offset=offset
    )
    
    data = [
        PickupSummary.model_validate(req).model_dump() for req in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Pickups history retrieved.")

@router.get(
    "/active",
    status_code=status.HTTP_200_OK,
    summary="Retrieve active operational pickups"
)
async def get_active(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    # Query scheduled/in_transit status pickups
    pickups, total = await service.search_pickups(
        status="in_transit",
        limit=limit,
        offset=offset
    )
    data = [
        PickupSummary.model_validate(req).model_dump() for req in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Active pickups retrieved.")

@router.get(
    "/completed",
    status_code=status.HTTP_200_OK,
    summary="Retrieve completed pickups list"
)
async def get_completed(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    pickups, total = await service.search_pickups(
        status="completed",
        limit=limit,
        offset=offset
    )
    data = [
        PickupSummary.model_validate(req).model_dump() for req in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Completed pickups retrieved.")

@router.get(
    "/cancelled",
    status_code=status.HTTP_200_OK,
    summary="Retrieve cancelled pickups list"
)
async def get_cancelled(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    pickups, total = await service.search_pickups(
        status="cancelled",
        limit=limit,
        offset=offset
    )
    data = [
        PickupSummary.model_validate(req).model_dump() for req in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=offset, message="Cancelled pickups retrieved.")

# ==========================================
# 2. Main Lifecycle APIs
# ==========================================
@router.api_route(
    "",
    methods=["POST"],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new pickup request for a waste listing"
)
@router.api_route(
    "/",
    methods=["POST"],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new pickup request for a waste listing"
)
async def create_pickup_request(
    payload: PickupRequestCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.send_pickup_request(current_user.id, payload)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(
        data=data.model_dump(),
        message="Pickup request submitted successfully.",
        status_code=status.HTTP_201_CREATED
    )

@router.api_route(
    "",
    methods=["GET"],
    status_code=status.HTTP_200_OK,
    summary="Retrieve pickup requests based on authenticated user role"
)
@router.api_route(
    "/",
    methods=["GET"],
    status_code=status.HTTP_200_OK,
    summary="Retrieve pickup requests based on authenticated user role"
)
async def get_pickups_list(
    listing_id: int | None = Query(None, alias="listing"),
    status_filter: str | None = Query(None, alias="status"),
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    page: int | None = Query(None),
    sort: str | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    calc_offset = (page - 1) * limit if (page and page > 1 and offset == 0) else offset
    service = PickupService(db)
    # Lister filter if user, plus any factory owned by user in Factory Mode
    user_factory = await service.factory_repo.get_factory_by_user_id(current_user.id)
    user_id = current_user.id if (current_user.role == "user" and not listing_id) else None
    or_factory_id = user_factory.id if (user_id is not None and user_factory is not None) else None

    pickups, total = await service.search_pickups(
        user_id=user_id,
        or_factory_id=or_factory_id,
        waste_listing_id=listing_id,
        status=status_filter,
        limit=limit,
        offset=calc_offset
    )
    data = [
        PickupRequestDetailsData.model_validate(req).model_dump() for req in pickups
    ]
    return paginated_response(data=data, total=total, limit=limit, offset=calc_offset, message="Pickups retrieved successfully.")

@router.get(
    "/{pickup_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve complete pickup request details"
)
async def get_pickup_details(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.get_request(pickup_id)
    user_factory = await service.factory_repo.get_factory_by_user_id(current_user.id)
    owns_factory_pickup = user_factory is not None and request.factory_id == user_factory.id
    # Check permissions
    if current_user.role == "user" and request.user_id != current_user.id and not owns_factory_pickup:
        from app.core.exceptions import PermissionDeniedException
        raise PermissionDeniedException()
        
    data = PickupRequestDetailsData.model_validate(request)
    data_dict = data.model_dump()

    from sqlalchemy import select
    from app.models.factory_review import FactoryReview
    res_review = await db.execute(
        select(FactoryReview.id).where(FactoryReview.pickup_request_id == pickup_id)
    )
    data_dict["is_reviewed"] = res_review.scalar_one_or_none() is not None

    return success_response(
        data=data_dict,
        message="Pickup request details retrieved."
    )

# ==========================================
# 3. Decision APIs
# ==========================================
@router.api_route(
    "/{pickup_id}/accept",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Accept pickup request and lock collection offer"
)
async def accept_pickup(
    pickup_id: int,
    payload: dict | None = Body(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.accept_request(pickup_id, current_user.id, payload)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup request accepted.")

@router.api_route(
    "/{pickup_id}/reject",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Reject pickup request with reason details"
)
async def reject_pickup(
    pickup_id: int,
    payload: RejectPickupPayload | None = Body(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    p_obj = payload or RejectPickupPayload(rejection_reason="Listing owner declined offer.")
    request = await service.reject_request(pickup_id, current_user.id, p_obj)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup request rejected.")

@router.api_route(
    "/{pickup_id}/cancel",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Cancel pickup request before completion"
)
async def cancel_pickup(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.cancel_pickup(pickup_id, current_user.id)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup request cancelled successfully.")

@router.put(
    "/{pickup_id}/restore",
    status_code=status.HTTP_200_OK,
    summary="Restore cancelled pickup (Admin only)"
)
async def restore_pickup(
    pickup_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.restore_pickup(pickup_id, current_admin)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup restored successfully by Admin.")

@router.api_route(
    "/{pickup_id}/status",
    methods=["PATCH", "PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Update pickup request status"
)
async def update_pickup_status(
    pickup_id: int,
    payload: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    new_status = payload.get("status")
    if not new_status:
        raise AppException(code="BAD_REQUEST", message="Status field is required.", status_code=400)
    service = PickupService(db)
    request = await service.update_status(pickup_id, new_status)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message=f"Pickup status updated to {new_status}.")

# ==========================================
# 4. Scheduling APIs
# ==========================================
@router.put(
    "/{pickup_id}/schedule",
    status_code=status.HTTP_200_OK,
    summary="Schedule pickup date, time and assign resources"
)
async def schedule_pickup(
    pickup_id: int,
    payload: PickupSchedulePayload,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.schedule_pickup(pickup_id, current_factory.id, payload)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup scheduled.")

@router.put(
    "/{pickup_id}/reschedule",
    status_code=status.HTTP_200_OK,
    summary="Modify scheduling details of an existing pickup"
)
async def reschedule_pickup(
    pickup_id: int,
    payload: PickupSchedulePayload,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.reschedule_pickup(pickup_id, current_factory.id, payload)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup rescheduled successfully.")

@router.get(
    "/{pickup_id}/schedule",
    status_code=status.HTTP_200_OK,
    summary="Retrieve scheduled pickup info"
)
async def get_pickup_schedule(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.get_request(pickup_id)
    data = {
        "scheduled_date": request.scheduled_date,
        "scheduled_time_slot": request.scheduled_time_slot,
        "status": request.status
    }
    return success_response(data=data, message="Scheduled details loaded.")

# ==========================================
# 5. Driver & Tracking APIs
# ==========================================
@router.put(
    "/{pickup_id}/assign-driver",
    status_code=status.HTTP_200_OK,
    summary="Assign driver details (Factory only)"
)
async def assign_driver(
    pickup_id: int,
    payload: DriverAssignPayload,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.assign_driver(pickup_id, current_factory.id, payload)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Driver details assigned.")

@router.put(
    "/{pickup_id}/driver-location",
    status_code=status.HTTP_200_OK,
    summary="Update driver live GPS coordinates"
)
async def update_driver_location(
    pickup_id: int,
    payload: GPSUpdatePayload,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.update_tracking_location(pickup_id, current_factory.id, payload)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Driver tracking coordinates updated.")

@router.get(
    "/{pickup_id}/driver",
    status_code=status.HTTP_200_OK,
    summary="Retrieve driver information details"
)
async def get_driver_info(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.get_request(pickup_id)
    data = {
        "driver_name": request.driver_name,
        "driver_phone": request.driver_phone,
        "vehicle_number": request.vehicle_number
    }
    return success_response(data=data, message="Driver information loaded.")

@router.get(
    "/{pickup_id}/tracking",
    status_code=status.HTTP_200_OK,
    summary="Retrieve full tracking telemetry for live map display"
)
async def get_tracking_info(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.get_request(pickup_id)
    
    # Check if arrived sub-status exists in Redis
    from app.core.session import redis_client
    arrived = await redis_client.exists(f"pickup_arrived:{pickup_id}") > 0

    # Build enriched tracking payload for live map
    listing = request.listing
    factory = request.factory
    user = request.user

    # Determine distinct coordinates for pickup, driver truck, and factory
    p_lat = float(listing.pickup_latitude) if getattr(listing, "pickup_latitude", None) else (float(user.latitude) if user and getattr(user, "latitude", None) else 12.9716)
    p_lng = float(listing.pickup_longitude) if getattr(listing, "pickup_longitude", None) else (float(user.longitude) if user and getattr(user, "longitude", None) else 77.5946)

    t_lat = float(request.truck_lat) if request.truck_lat is not None else (p_lat - 0.012)
    t_lng = float(request.truck_lng) if request.truck_lng is not None else (p_lng - 0.015)

    f_lat = float(factory.latitude) if factory and getattr(factory, "latitude", None) else (p_lat + 0.020)
    f_lng = float(factory.longitude) if factory and getattr(factory, "longitude", None) else (p_lng + 0.022)

    data = {
        "id": request.id,
        "status": "arrived" if (arrived and request.status in ["in_transit", "scheduled", "accepted", "driver_assigned"]) else request.status,
        "scheduled_date": str(request.scheduled_date) if request.scheduled_date else None,
        "time_slot": request.scheduled_time_slot,
        "created_at": request.created_at.isoformat() if request.created_at else None,
        "updated_at": request.updated_at.isoformat() if request.updated_at else None,

        # Driver GPS telemetry
        "driver": {
            "latitude": t_lat,
            "longitude": t_lng,
            "name": request.driver_name or "Rajesh Kumar",
            "phone": request.driver_phone or "+91 98765 43210",
            "vehicle_number": request.vehicle_number or "KA-01-ME-1234",
            "speed": 28,
            "heading": 45,
            "updated_at": request.updated_at.isoformat() if request.updated_at else None,
        },

        # Pickup collection site coordinates
        "pickup": {
            "latitude": p_lat,
            "longitude": p_lng,
            "address": getattr(listing, "pickup_address", None) or getattr(user, "address", None) or "Pickup Location",
            "waste_type": getattr(listing, "title", None) or getattr(listing, "category_name", None) or "Recyclable Waste",
            "weight_kg": float(listing.quantity) if getattr(listing, "quantity", None) else 0.0,
        },

        # Factory destination coordinates
        "factory": {
            "id": factory.id if factory else 1,
            "name": factory.name if factory else "Recycling Hub",
            "latitude": f_lat,
            "longitude": f_lng,
            "city": getattr(factory, "city", None) or "",
            "state": getattr(factory, "state", None) or "",
            "is_verified": getattr(factory, "is_verified", True),
        },

        # Backward compatibility fields
        "latitude": float(request.truck_lat) if request.truck_lat is not None else None,
        "longitude": float(request.truck_lng) if request.truck_lng is not None else None,
        "driver_name": request.driver_name or "Rajesh Kumar",
    }
    return success_response(data=data, message="Tracking telemetry loaded.")

@router.get(
    "/route",
    status_code=status.HTTP_200_OK,
    summary="Proxy OSRM driving route request server-to-server"
)
async def get_osrm_route(
    waypoints: str = Query(..., description="Semicolon separated list of lng,lat pairs")
):
    """
    Fetches leg-by-leg OSRM driving route coordinates server-to-server.
    Bypasses browser CORS and AdBlocker restrictions.
    """
    import httpx
    parts = waypoints.split(";")
    if len(parts) < 2:
        return success_response(data=[], message="Invalid waypoints")

    all_coordinates = []
    async with httpx.AsyncClient(timeout=10.0) as client:
        for i in range(len(parts) - 1):
            start = parts[i]
            end = parts[i + 1]
            osrm_url = f"https://router.project-osrm.org/route/v1/driving/{start};{end}?overview=full&geometries=geojson"
            try:
                resp = await client.get(osrm_url)
                res_data = resp.json()
                if res_data.get("code") == "Ok" and res_data.get("routes"):
                    leg_coords = res_data["routes"][0]["geometry"]["coordinates"]
                    if i == 0:
                        all_coordinates.extend(leg_coords)
                    else:
                        all_coordinates.extend(leg_coords[1:])
                else:
                    p1 = [float(c) for c in start.split(",")]
                    p2 = [float(c) for c in end.split(",")]
                    all_coordinates.extend([p1, p2])
            except Exception:
                p1 = [float(c) for c in start.split(",")]
                p2 = [float(c) for c in end.split(",")]
                all_coordinates.extend([p1, p2])

    return success_response(data=all_coordinates, message="Driving route loaded.")

@router.get(
    "/{pickup_id}/timeline",
    status_code=status.HTTP_200_OK,
    summary="Retrieve pickup history status timeline"
)
async def get_timeline(
    pickup_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.get_request(pickup_id)
    data = [
        ProcessingStatusResponseData.model_validate(h).model_dump() for h in request.processing_history
    ]
    return success_response(data=data, message="Timeline details loaded.")

@router.api_route(
    "/{pickup_id}/processing",
    methods=["POST", "PUT"],
    status_code=status.HTTP_201_CREATED,
    summary="Add processing stage for a pickup request"
)
async def add_pickup_processing_stage(
    pickup_id: int,
    payload: dict = Body(...),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    from app.services.processing_service import ProcessingService
    service = ProcessingService(db)
    stage_name = payload.get("stage") or payload.get("processing_stage") or "received"
    note_val = payload.get("note") or payload.get("notes") or ""
    status_payload = ProcessingStatusCreate(stage=stage_name, note=note_val)
    status_item = await service.add_processing_stage(pickup_id, current_factory.id, status_payload)
    data = ProcessingStatusResponseData.model_validate(status_item)
    return success_response(
        data=data.model_dump(),
        message="Processing stage added.",
        status_code=status.HTTP_201_CREATED
    )

# ==========================================
# 6. Collection & Weight Verification APIs
# ==========================================
@router.api_route(
    "/{pickup_id}/collect",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Mark waste as collected by driver at site location"
)
async def mark_collected(
    pickup_id: int,
    current_user: User | None = Depends(get_optional_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.mark_collected(pickup_id)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Waste marked as collected at pickup site.")

@router.api_route(
    "/{pickup_id}/arrived",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Mark logistics driver as arrived (Factory only)"
)
async def mark_arrived(
    pickup_id: int,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    await service.mark_arrived(pickup_id, current_factory.id)
    return success_response(message="Driver marked as arrived.")

@router.api_route(
    "/{pickup_id}/start",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Start collection process"
)
async def start_pickup(
    pickup_id: int,
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.start_transit(pickup_id, current_factory.id)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup collection started.")

@router.api_route(
    "/{pickup_id}/verify-weight",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Verify collected waste weight (Factory only)"
)
async def verify_weight(
    pickup_id: int,
    weight_kg: float = Query(..., ge=0.01),
    current_factory: User = Depends(require_factory),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    request = await service.verify_weight(pickup_id, current_factory.id, weight_kg)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Weight successfully verified.")

@router.api_route(
    "/{pickup_id}/complete",
    methods=["PUT", "POST"],
    status_code=status.HTTP_200_OK,
    summary="Complete pickup and trigger points transfer"
)
async def complete_pickup(
    pickup_id: int,
    payload: PickupCompletionPayload | None = Body(None),
    current_user: User | None = Depends(get_optional_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = PickupService(db)
    req = await service.get_request(pickup_id)
    factory_id = req.factory_id
    f_payload = payload or PickupCompletionPayload(actual_weight_kg=req.actual_weight_kg or Decimal("25.0"))
    request = await service.complete_pickup(pickup_id, factory_id, f_payload)
    data = PickupRequestDetailsData.model_validate(request)
    return success_response(data=data.model_dump(), message="Pickup request completed successfully.")
