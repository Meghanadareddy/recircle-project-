from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.core.responses import paginated_response, success_response
from app.models.user import User
from app.schemas.notification import (
    DeviceRegisterPayload,
    NotificationPreferencesUpdate,
    NotificationResponseData,
)
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/notifications", tags=["In-App & Push Notification Center"])

# ==========================================
# 1. Notification Center APIs
# ==========================================
@router.get(
    "",
    status_code=status.HTTP_200_OK,
    summary="Retrieve user notifications (paginated)"
)
async def get_notifications(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    notifications, total = await service.repository.list_user_notifications(current_user.id, limit, offset)
    data = [NotificationResponseData.model_validate(item).model_dump() for item in notifications]
    return paginated_response(
        data=data,
        total=total,
        limit=limit,
        offset=offset,
        message="Notifications retrieved."
    )

@router.get(
    "/unread-count",
    status_code=status.HTTP_200_OK,
    summary="Get count of unread notifications for badge"
)
async def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    count = await service.get_unread_count(current_user.id)
    return success_response(data={"count": count}, message="Unread count loaded.")

@router.post(
    "/fcm-token",
    status_code=status.HTTP_200_OK,
    summary="Update FCM push token"
)
async def update_fcm_token(
    payload: dict,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    token = payload.get("fcm_token") or payload.get("token") or ""
    if token:
        current_user.fcm_token = token
        db.add(current_user)
        await db.commit()
    return success_response(message="FCM push token updated successfully.")

@router.get(
    "/{notification_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve specific notification details"
)
async def get_notification(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    notification = await service.get_notification_details(notification_id, current_user.id)
    data = NotificationResponseData.model_validate(notification)
    return success_response(data=data.model_dump(), message="Notification details loaded.")

@router.put(
    "/{notification_id}/read",
    status_code=status.HTTP_200_OK,
    summary="Mark single notification as read"
)
async def mark_single_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    await service.mark_notifications_read(current_user.id, [notification_id])
    return success_response(message="Notification marked as read.")

@router.put(
    "/read-all",
    status_code=status.HTTP_200_OK,
    summary="Mark all notifications as read"
)
async def mark_all_read(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    count = await service.mark_notifications_read(current_user.id, None)
    return success_response(data={"marked_count": count}, message="All notifications marked as read.")

@router.delete(
    "/{notification_id}",
    status_code=status.HTTP_200_OK,
    summary="Soft delete specific notification"
)
async def delete_notification(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    await service.delete_notification(current_user.id, notification_id)
    return success_response(message="Notification deleted successfully.")

@router.delete(
    "/clear-all",
    status_code=status.HTTP_200_OK,
    summary="Clear and archive all notifications"
)
async def clear_all(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    await service.clear_all_notifications(current_user.id)
    return success_response(message="All notifications cleared and archived.")

# ==========================================
# 2. Device Registration APIs
# ==========================================
@router.post(
    "/devices/register",
    status_code=status.HTTP_200_OK,
    summary="Register or update device push token"
)
async def register_device(
    payload: DeviceRegisterPayload,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    data = await service.register_device(current_user.id, payload)
    return success_response(data=data, message="Device registered successfully.")

@router.delete(
    "/devices/{device_id}",
    status_code=status.HTTP_200_OK,
    summary="Remove registered device session"
)
async def remove_device(
    device_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    await service.remove_device(current_user.id, device_id)
    return success_response(message="Device unregistered.")

@router.get(
    "/devices",
    status_code=status.HTTP_200_OK,
    summary="Retrieve all registered device sessions"
)
async def get_devices(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    data = await service.get_registered_devices(current_user.id)
    return success_response(data=data, message="Registered devices retrieved.")

# ==========================================
# 3. Notification Preferences APIs
# ==========================================
@router.get(
    "/preferences",
    status_code=status.HTTP_200_OK,
    summary="Retrieve notification alerts preferences"
)
async def get_preferences(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    data = await service.get_preferences(current_user.id)
    return success_response(data=data, message="Notification preferences loaded.")

@router.put(
    "/preferences",
    status_code=status.HTTP_200_OK,
    summary="Update notification alerts preferences"
)
async def update_preferences(
    payload: NotificationPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = NotificationService(db)
    data = await service.update_preferences(current_user.id, payload)
    return success_response(data=data, message="Notification preferences updated successfully.")
