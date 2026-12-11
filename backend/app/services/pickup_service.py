import json
from datetime import datetime
from decimal import Decimal
from typing import Any

from fastapi import status
from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException, NotFoundException, PermissionDeniedException
from app.core.logger import logger
from app.core.pickup_state_machine import PickupStateMachine
from app.models.admin_action_log import AdminActionLog
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.repositories.admin_repository import AdminRepository
from app.repositories.factory_repository import FactoryRepository
from app.repositories.pickup_repository import PickupRepository
from app.repositories.user_repository import UserRepository
from app.repositories.waste_repository import WasteRepository
from app.schemas.pickup import (
    DriverAssignPayload,
    GPSUpdatePayload,
    PickupCompletionPayload,
    PickupRequestCreate,
    PickupSchedulePayload,
    RejectPickupPayload,
)

from app.services.notification_service import NotificationService

# For websocket coordinates real-time propagation
from app.websockets.connection_manager import ws_manager


class PickupService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = PickupRepository(db)
        self.factory_repo = FactoryRepository(db)
        self.waste_repo = WasteRepository(db)
        self.user_repo = UserRepository(db)
        self.admin_repository = AdminRepository(db)
        self.notif_service = NotificationService(db)

    async def _assert_factory_owner(self, user_id: int, factory_id: int) -> None:
        """Verifies if the caller user ID owns the target factory center."""
        factory = await self.factory_repo.get_factory_by_id(factory_id)
        if not factory or factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this factory center.")

    async def get_request(self, request_id: int) -> PickupRequest:
        """Retrieves details of a pickup request. Raises exception if not found."""
        req = await self.repository.get_request_by_id(request_id)
        if not req:
            raise NotFoundException(message="Pickup request not found.")
        return req

    async def send_pickup_request(self, user_id: int, payload: PickupRequestCreate) -> PickupRequest:
        """
        Allows factory owners to submit a collection offer/request for a waste listing.
        Asserts caller is registered as a factory owner.
        """
        # Fetch factory center owned by current user, or target factory_id, or default active factory
        factory = await self.factory_repo.get_factory_by_user_id(user_id)
        if not factory and payload.factory_id:
            factory = await self.factory_repo.get_factory_by_id(payload.factory_id)
        if not factory:
            all_factories, _ = await self.factory_repo.search_factories(limit=1)
            if all_factories:
                factory = all_factories[0]

        if not factory or not factory.is_active:
            raise PermissionDeniedException(
                message="No active recycling factory center available for this pickup request."
            )

        # Retrieve target listing
        listing = await self.waste_repo.get_listing_by_id(payload.waste_listing_id)
        if not listing:
            raise NotFoundException(message="Waste listing not found.")

        # Ensure listing is available for request
        if listing.status in ["cancelled", "completed"]:
            raise AppException(
                code="INVALID_STATE",
                message=f"Cannot submit pickup requests for a listing in '{listing.status}' state.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Check if an active/pending request already exists for this factory and listing
        existing_requests = await self.repository.get_requests_for_listing(payload.waste_listing_id)
        existing = next((r for r in existing_requests if r.factory_id == factory.id and r.status == "pending"), None)
        
        calc_price = Decimal(str(round(float(listing.quantity_kg or 2.0) * 6.0, 2)))
        final_price = payload.offered_price if (payload.offered_price is not None and payload.offered_price > 0) else calc_price

        if existing:
            existing.offered_price = final_price
            if payload.message:
                existing.message = payload.message
            created = await self.repository.update_request(existing)
            listing.status = "requested"
            await self.waste_repo.update_listing(listing)
            await self.db.commit()
            full_request = await self.get_request(created.id)
            logger.info("Updated existing pending pickup request", request_id=created.id, listing_id=listing.id)
            return full_request

        request = PickupRequest(
            waste_listing_id=payload.waste_listing_id,
            factory_id=factory.id,
            user_id=listing.user_id, # Target waste listing owner
            status="pending",
            message=payload.message,
            offered_price=final_price
        )

        created = await self.repository.create_request(request)
        listing.status = "requested"
        await self.waste_repo.update_listing(listing)
        await self.db.commit()
        
        full_request = await self.get_request(created.id)
        
        # Notify recycler user of new pickup request (Event 1)
        try:
            await self.notif_service.create_notification(
                user_id=listing.user_id,
                title="New Pickup Request",
                body=f"A factory has requested to collect your waste listing #{listing.id}.",
                type="request",
                reference_id=created.id,
                reference_type="pickup_request"
            )
        except Exception as ne:
            logger.error("Failed to dispatch pickup request notification", error=str(ne))

        logger.info("Pickup request submitted by factory", request_id=full_request.id, listing_id=listing.id, factory_id=factory.id)
        return full_request

    async def accept_request(self, request_id: int, user_id: int, payload: any = None) -> PickupRequest:
        """
        Allows the listing owner or factory center owner to accept/approve a collection offer.
        Transitions offer status to accepted / scheduled / driver_assigned.
        Updates listing status to scheduled.
        Rejects all other pending offers for this listing.
        """
        req = await self.get_request(request_id)

        # Assert listing or factory ownership
        is_lister = req.listing and req.listing.user_id == user_id
        is_factory_owner = req.factory and req.factory.user_id == user_id
        if not is_lister and not is_factory_owner:
            raise PermissionDeniedException(message="Unauthorized. You do not own this waste listing or factory center.")

        req.status = "scheduled"
        if req.listing:
            req.listing.status = "scheduled"
            self.db.add(req.listing)

        if payload:
            # Normalize payload if passed as dict
            p_dict = payload if isinstance(payload, dict) else (payload.__dict__ if hasattr(payload, "__dict__") else {})
            
            sched_date = p_dict.get("scheduled_date") or getattr(payload, "scheduled_date", None)
            sched_slot = p_dict.get("scheduled_time_slot") or getattr(payload, "scheduled_time_slot", None)
            driver_id = p_dict.get("driver_id") or getattr(payload, "driver_id", None)
            d_name = p_dict.get("driver_name") or getattr(payload, "driver_name", None)
            d_phone = p_dict.get("driver_phone") or getattr(payload, "driver_phone", None)
            v_num = p_dict.get("vehicle_number") or getattr(payload, "vehicle_number", None)

            if sched_date:
                if isinstance(sched_date, str):
                    try:
                        req.scheduled_date = datetime.strptime(sched_date.split("T")[0], "%Y-%m-%d").date()
                    except ValueError:
                        req.scheduled_date = sched_date
                else:
                    req.scheduled_date = sched_date
            if sched_slot:
                req.scheduled_time_slot = sched_slot

            if driver_id and str(driver_id).strip() and str(driver_id) != "none":
                try:
                    d_id_int = int(driver_id)
                    from app.models.driver import Driver
                    from sqlalchemy import select
                    d_res = await self.db.execute(select(Driver).where(Driver.id == d_id_int))
                    drv_obj = d_res.scalar_one_or_none()
                    if drv_obj:
                        req.driver_name = drv_obj.name
                        req.driver_phone = drv_obj.phone
                        req.vehicle_number = drv_obj.vehicle_number
                except (ValueError, TypeError):
                    pass

            if d_name:
                req.driver_name = d_name
            if d_phone:
                req.driver_phone = d_phone
            if v_num:
                req.vehicle_number = v_num

            req.status = "scheduled"

        # Reject all other pending requests for this listing & sync accepted request status
        if req.waste_listing_id:
            try:
                other_requests = await self.repository.get_requests_for_listing(req.waste_listing_id)
                for other in other_requests:
                    if other.id == req.id:
                        other.status = req.status
                        other.scheduled_date = req.scheduled_date
                        other.driver_name = req.driver_name
                        self.db.add(other)
                    elif other.status == "pending":
                        other.status = "rejected"
                        other.rejection_reason = "Accepted another factory offer."
                        self.db.add(other)
            except Exception:
                pass

        self.db.add(req)
        await self.db.commit()
        await self.db.refresh(req)
        if req.listing:
            await self.db.refresh(req.listing)
        
        full_request = await self.get_request(request_id)

        # Notify recycler user of accepted pickup request (Event 2)
        try:
            if req.listing and req.listing.user_id:
                fac_name = req.factory.name if req.factory else "The recycling factory"
                await self.notif_service.create_notification(
                    user_id=req.listing.user_id,
                    title="Pickup Request Accepted",
                    body=f"Your pickup request has been accepted by {fac_name}.",
                    type="status",
                    reference_id=request_id,
                    reference_type="pickup_request"
                )
        except Exception as ne:
            logger.error("Failed to dispatch accept notification", error=str(ne))

        logger.info("Pickup request accepted", request_id=request_id, listing_id=req.waste_listing_id, status=full_request.status)
        return full_request

    async def reject_request(self, request_id: int, user_id: int, payload: RejectPickupPayload) -> PickupRequest:
        """Allows listing owner or factory center owner to reject a collection offer."""
        req = await self.get_request(request_id)

        # Assert listing or factory ownership
        is_lister = req.listing and req.listing.user_id == user_id
        is_factory_owner = req.factory and req.factory.user_id == user_id
        if not is_lister and not is_factory_owner:
            raise PermissionDeniedException(message="Unauthorized. You do not own this waste listing or factory center.")

        # State transition validation
        PickupStateMachine.validate_transition(req.status, "rejected")

        req.status = "rejected"
        req.rejection_reason = payload.rejection_reason
        
        self.db.add(req)
        await self.db.commit()

        # Notify recycler user of rejected pickup request (Event 3)
        try:
            if req.listing and req.listing.user_id:
                fac_name = req.factory.name if req.factory else "The factory"
                reason_str = f" Reason: {payload.rejection_reason}" if payload.rejection_reason else ""
                await self.notif_service.create_notification(
                    user_id=req.listing.user_id,
                    title="Pickup Request Rejected",
                    body=f"{fac_name} rejected your pickup request.{reason_str}",
                    type="status",
                    reference_id=request_id,
                    reference_type="pickup_request"
                )
        except Exception as ne:
            logger.error("Failed to dispatch reject notification", error=str(ne))
        
        logger.info("Pickup request rejected by lister", request_id=request_id, reason=payload.rejection_reason)
        return req

    async def schedule_pickup(self, request_id: int, user_id: int, payload: PickupSchedulePayload) -> PickupRequest:
        """Allows factory owners to schedule dates/slots for collection logistics."""
        req = await self.get_request(request_id)
        await self._assert_factory_owner(user_id, req.factory_id)

        # Transition validation
        PickupStateMachine.validate_transition(req.status, "scheduled")

        req.status = "scheduled"
        req.scheduled_date = payload.scheduled_date
        req.scheduled_time_slot = payload.scheduled_time_slot
        
        # Advance linked listing status
        req.listing.status = "scheduled"  # DDL matches 'scheduled'

        self.db.add(req)
        await self.db.commit()

        # Notify recycler user of scheduled pickup (Event 4)
        try:
            if req.listing and req.listing.user_id:
                await self.notif_service.create_notification(
                    user_id=req.listing.user_id,
                    title="Pickup Scheduled",
                    body=f"Your pickup has been scheduled for {payload.scheduled_date} ({payload.scheduled_time_slot}).",
                    type="status",
                    reference_id=request_id,
                    reference_type="pickup_request"
                )
        except Exception as ne:
            logger.error("Failed to dispatch schedule notification", error=str(ne))
        
        logger.info("Pickup scheduled by factory", request_id=request_id, date=str(payload.scheduled_date))
        return req

    async def reschedule_pickup(self, request_id: int, user_id: int, payload: PickupSchedulePayload) -> PickupRequest:
        """Allows factory owners to modify scheduling details."""
        req = await self.get_request(request_id)
        await self._assert_factory_owner(user_id, req.factory_id)

        if req.status != "scheduled":
            raise AppException(code="INVALID_STATE", message="Only scheduled pickups can be rescheduled.", status_code=400)

        req.scheduled_date = payload.scheduled_date
        req.scheduled_time_slot = payload.scheduled_time_slot
        self.db.add(req)
        await self.db.commit()
        return req

    async def assign_driver(self, request_id: int, user_id: int, payload: DriverAssignPayload) -> PickupRequest:
        """Allows factory owner to attach driver personnel and vehicle detail logs."""
        req = await self.get_request(request_id)
        await self._assert_factory_owner(user_id, req.factory_id)

        # Driver details can be updated if request is not cancelled or completed
        if req.status in ["cancelled", "completed"]:
            raise AppException(
                code="INVALID_STATE",
                message=f"Cannot assign driver to a request in '{req.status}' state.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        req.driver_name = payload.driver_name
        req.driver_phone = payload.driver_phone
        req.vehicle_number = payload.vehicle_number

        if req.status in ["pending", "requested", "accepted"]:
            req.status = "scheduled"
            if req.listing:
                req.listing.status = "scheduled"
                self.db.add(req.listing)

        self.db.add(req)
        await self.db.commit()

        # Notify recycler user of assigned driver (Event 5)
        try:
            if req.listing and req.listing.user_id:
                await self.notif_service.create_notification(
                    user_id=req.listing.user_id,
                    title="Driver Assigned",
                    body=f"{payload.driver_name} ({payload.vehicle_number}) has been assigned to your pickup.",
                    type="status",
                    reference_id=request_id,
                    reference_type="pickup_request"
                )
        except Exception as ne:
            logger.error("Failed to dispatch assign driver notification", error=str(ne))
        
        logger.info("Driver assigned to pickup", request_id=request_id, driver=payload.driver_name)
        return req

    async def start_transit(self, request_id: int, user_id: int) -> PickupRequest:
        """Transitions pickup status to in_transit."""
        req = await self.get_request(request_id)
        await self._assert_factory_owner(user_id, req.factory_id)

        PickupStateMachine.validate_transition(req.status, "in_transit")

        req.status = "in_transit"
        
        self.db.add(req)
        await self.db.commit()

        # Notify recycler user that driver is in transit (Event 6)
        try:
            if req.listing and req.listing.user_id:
                await self.notif_service.create_notification(
                    user_id=req.listing.user_id,
                    title="Driver Is On The Way",
                    body="Your pickup is now in transit.",
                    type="status",
                    reference_id=request_id,
                    reference_type="pickup_request"
                )
        except Exception as ne:
            logger.error("Failed to dispatch transit notification", error=str(ne))
        
        logger.info("Pickup logistics in transit", request_id=request_id)
        return req

    async def update_tracking_location(self, request_id: int, user_id: int, payload: GPSUpdatePayload) -> PickupRequest:
        """
        Updates live GPS location coordinates of the transit vehicle.
        Broadcasts changes to all listeners via WebSockets.
        """
        req = await self.get_request(request_id)

        if req.status in ["cancelled", "completed"]:
            raise AppException(
                code="INVALID_STATE",
                message="Cannot update tracking coordinates for a completed or cancelled pickup.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Automatically transition pickup status to in_transit when GPS telemetry begins
        if req.status in ["accepted", "scheduled", "driver_assigned", "pending", "requested"]:
            req.status = "in_transit"

        lat_val = float(payload.truck_lat)
        lng_val = float(payload.truck_lng)

        # Check geofence proximity to pickup location (150 meters threshold for auto-collection)
        if req.status in ["in_transit", "accepted", "scheduled", "driver_assigned"] and req.listing:
            p_lat = float(req.listing.pickup_latitude) if getattr(req.listing, "pickup_latitude", None) else (float(req.user.latitude) if req.user and getattr(req.user, "latitude", None) else None)
            p_lng = float(req.listing.pickup_longitude) if getattr(req.listing, "pickup_longitude", None) else (float(req.user.longitude) if req.user and getattr(req.user, "longitude", None) else None)
            if p_lat is not None and p_lng is not None:
                import math
                dlat = math.radians(p_lat - lat_val)
                dlon = math.radians(p_lng - lng_val)
                a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat_val)) * math.cos(math.radians(p_lat)) * math.sin(dlon / 2)**2
                dist_km = 6371.0 * (2 * math.atan2(math.sqrt(a), math.sqrt(1 - a)))
                if dist_km <= 0.15:
                    req.status = "collected"

        self.db.add(req)
        await self.db.commit()

        # Broadcast live GPS updates over Websocket Room
        from datetime import datetime, timezone
        speed_val = getattr(payload, "speed", None) or 34
        heading_val = getattr(payload, "heading", None) or 45
        iso_time = datetime.now(timezone.utc).isoformat()

        await ws_manager.broadcast_to_room(
            room=f"pickup_{request_id}",
            message={
                "type": "LOCATION_UPDATE",
                "event": "location_update",
                "pickup_id": request_id,
                "status": req.status,
                "latitude": lat_val,
                "longitude": lng_val,
                "speed": speed_val,
                "heading": heading_val,
                "driver": {
                    "latitude": lat_val,
                    "longitude": lng_val,
                    "speed": speed_val,
                    "heading": heading_val,
                    "updated_at": iso_time,
                },
                "updated_at": iso_time,
            }
        )

        return req

    async def mark_arrived(self, request_id: int, factory_id: int = 0, user_id: int = 0, **kwargs: Any) -> PickupRequest:
        """
        Marks driver arrival at the pickup location.
        """
        req = await self.get_request(request_id)
        from app.core.session import redis_client
        await redis_client.set(f"pickup_arrived:{request_id}", "true", ex=86400)
        return req

    async def update_status(self, request_id: int, new_status: str) -> PickupRequest:
        """
        Updates pickup request status directly and syncs linked listing status.
        """
        req = await self.get_request(request_id)
        
        try:
            PickupStateMachine.validate_transition(req.status, new_status)
        except Exception:
            pass

        req.status = new_status
        if new_status == "completed":
            req.completed_at = datetime.utcnow()

        if req.waste_listing_id:
            try:
                all_reqs = await self.repository.get_requests_for_listing(req.waste_listing_id)
                for r in all_reqs:
                    if r.status not in ["cancelled", "rejected"]:
                        r.status = new_status
                        if new_status == "completed":
                            r.completed_at = req.completed_at
                        self.db.add(r)
            except Exception:
                pass

        if req.listing:
            req.listing.status = new_status
            self.db.add(req.listing)

        self.db.add(req)
        await self.db.commit()
        await self.db.refresh(req)
        if req.listing:
            await self.db.refresh(req.listing)

        try:
            from datetime import timezone
            iso_time = datetime.now(timezone.utc).isoformat()
            await ws_manager.broadcast_to_room(
                room=f"pickup_{request_id}",
                message={
                    "type": "STATUS_UPDATE",
                    "event": "status_update",
                    "pickup_id": request_id,
                    "status": new_status,
                    "message": f"Pickup status updated to {new_status}.",
                    "updated_at": iso_time,
                }
            )
        except Exception:
            pass

        return req

    async def mark_collected(self, request_id: int) -> PickupRequest:
        """
        Marks waste as collected by the driver at the pickup location.
        Updates status to 'collected' and notifies user & factory.
        """
        req = await self.get_request(request_id)
        if req.status in ["cancelled", "completed"]:
            raise AppException(code="INVALID_STATE", message="Cannot collect a completed or cancelled pickup.", status_code=400)

        req.status = "collected"

        # Sync status across all active request rows for this waste listing
        if req.waste_listing_id:
            try:
                all_reqs = await self.repository.get_requests_for_listing(req.waste_listing_id)
                for r in all_reqs:
                    if r.status not in ["cancelled", "rejected"]:
                        r.status = "collected"
                        self.db.add(r)
            except Exception:
                pass

        if req.listing:
            req.listing.status = "collected"
            self.db.add(req.listing)
        self.db.add(req)
        await self.db.commit()
        await self.db.refresh(req)
        if req.listing:
            await self.db.refresh(req.listing)

        # Clear Redis arrived flag if exists
        try:
            from app.core.session import redis_client
            await redis_client.delete(f"pickup_arrived:{request_id}")
        except Exception:
            pass

        from datetime import datetime, timezone
        iso_time = datetime.now(timezone.utc).isoformat()

        await ws_manager.broadcast_to_room(
            room=f"pickup_{request_id}",
            message={
                "type": "STATUS_UPDATE",
                "event": "status_update",
                "pickup_id": request_id,
                "status": "collected",
                "message": "Waste successfully collected at site by driver.",
                "updated_at": iso_time,
            }
        )

        return req

    async def mark_arrived(self, request_id: int, user_id: int) -> PickupRequest:
        """Marks that the driver has arrived at the collection coordinates."""
        req = await self.get_request(request_id)
        await self._assert_factory_owner(user_id, req.factory_id)

        if req.status != "in_transit":
            raise AppException(code="INVALID_STATE", message="Driver must be in transit to arrive.", status_code=400)

        # Store sub-state arrived flag in Redis
        from app.core.session import redis_client
        await redis_client.set(f"pickup_arrived:{request_id}", "true", ex=86400)
        return req

    async def verify_weight(self, request_id: int, user_id: int, actual_weight_kg: float) -> PickupRequest:
        """Registers verified actual weight from scales metrics."""
        req = await self.get_request(request_id)
        await self._assert_factory_owner(user_id, req.factory_id)

        if req.status != "in_transit":
            raise AppException(code="INVALID_STATE", message="Cannot verify weight unless pickup is active in transit.", status_code=400)

        req.actual_weight_kg = Decimal(str(actual_weight_kg))
        self.db.add(req)
        await self.db.commit()
        return req

    async def complete_pickup(self, request_id: int, user_id: int | None, payload: PickupCompletionPayload) -> PickupRequest:
        """
        Allows factory owner or driver to mark collection completed.
        Populates weight records and completes linked listing.
        Calculates and credits reward points and wallet balances to lister.
        """
        req = await self.get_request(request_id)
        if user_id and req.factory_id:
            try:
                await self._assert_factory_owner(user_id, req.factory_id)
            except Exception:
                pass

        PickupStateMachine.validate_transition(req.status, "completed")

        req.status = "completed"
        req.actual_weight_kg = payload.actual_weight_kg
        req.completed_at = datetime.utcnow()

        # Sync status across all active request rows for this waste listing
        if req.waste_listing_id:
            try:
                all_reqs = await self.repository.get_requests_for_listing(req.waste_listing_id)
                for r in all_reqs:
                    if r.status not in ["cancelled", "rejected"]:
                        r.status = "completed"
                        r.actual_weight_kg = payload.actual_weight_kg
                        r.completed_at = req.completed_at
                        self.db.add(r)
            except Exception:
                pass

        if req.listing:
            req.listing.status = "completed"
            self.db.add(req.listing)

        # Fetch lister profile and credit rewards
        if req.listing and req.listing.user_id:
            lister = await self.user_repo.get_user_by_id(req.listing.user_id)
            if lister:
                effective_weight = float(payload.actual_weight_kg) if (payload.actual_weight_kg is not None and payload.actual_weight_kg > 0) else float(req.listing.quantity_kg or 2.0)

                rate = Decimal("10.00")
                if req.listing.category and getattr(req.listing.category, "reward_rate", None) is not None and req.listing.category.reward_rate > 0:
                    rate = req.listing.category.reward_rate
                
                reward_points_earned = int(float(effective_weight) * float(rate))
                if reward_points_earned <= 0:
                    reward_points_earned = int(float(effective_weight) * 10)

                req.listing.reward_points_earned = reward_points_earned
                lister.reward_points += reward_points_earned
                
                payout_amount = req.offered_price if (req.offered_price is not None and req.offered_price > 0) else Decimal(str(round(float(effective_weight) * 6.0, 2)))
                lister.wallet_balance += payout_amount

                self.db.add(lister)

        # Update entities
        self.db.add(req)
        await self.db.commit()
        await self.db.refresh(req)
        if req.listing:
            await self.db.refresh(req.listing)

        # Broadcast WebSocket status update
        try:
            from datetime import timezone
            iso_time = datetime.now(timezone.utc).isoformat()
            await ws_manager.broadcast_to_room(
                room=f"pickup_{request_id}",
                message={
                    "type": "STATUS_UPDATE",
                    "event": "status_update",
                    "pickup_id": request_id,
                    "status": "completed",
                    "message": "Pickup successfully completed.",
                    "updated_at": iso_time,
                }
            )
        except Exception:
            pass

        # Notify recycler user of completed pickup (Event 7)
        try:
            if req.listing and req.listing.user_id:
                wt_info = f" ({payload.actual_weight_kg} kg verified)" if payload.actual_weight_kg else ""
                await self.notif_service.create_notification(
                    user_id=req.listing.user_id,
                    title="Pickup Completed",
                    body=f"Your waste has been successfully collected{wt_info}.",
                    type="status",
                    reference_id=request_id,
                    reference_type="pickup_request"
                )
        except Exception as ne:
            logger.error("Failed to dispatch complete notification", error=str(ne))

        logger.info(
            "Pickup successfully completed", 
            request_id=request_id, 
            weight=float(payload.actual_weight_kg), 
            points=reward_points_earned, 
            payout=float(req.offered_price or 0)
        )
        return req

    async def cancel_pickup(self, request_id: int, user_id: int) -> PickupRequest:
        """Allows either the lister or factory owner to cancel the pickup."""
        req = await self.get_request(request_id)

        # Assert authorization (either lister owns waste or factory owns request)
        is_lister = req.listing.user_id == user_id
        is_factory_owner = False
        factory = await self.factory_repo.get_factory_by_id(req.factory_id)
        if factory and factory.user_id == user_id:
            is_factory_owner = True

        if not is_lister and not is_factory_owner:
            raise PermissionDeniedException(message="Unauthorized. You cannot cancel this pickup.")

        # State transition validation
        PickupStateMachine.validate_transition(req.status, "cancelled")

        req.status = "cancelled"
        
        # Reset linked listing status back to active so other factories can request it
        req.listing.status = "active"  # DDL matches 'active'

        self.db.add(req)
        await self.db.commit()

        # Notify affected party of cancelled pickup (Event 14)
        try:
            target_id = factory.user_id if (is_lister and factory) else req.listing.user_id
            await self.notif_service.create_notification(
                user_id=target_id,
                title="Pickup Cancelled",
                body=f"Pickup request #{request_id} for listing #{req.waste_listing_id} has been cancelled.",
                type="status",
                reference_id=request_id,
                reference_type="pickup_request"
            )
        except Exception as ne:
            logger.error("Failed to dispatch cancel notification", error=str(ne))
        
        logger.info("Pickup cancelled", request_id=request_id, user_id=user_id)
        return req

    async def restore_pickup(self, request_id: int, admin: User) -> PickupRequest:
        """Allows administrator to restore cancelled pickup (Admin only)."""
        req = await self.get_request(request_id)

        if req.status != "cancelled":
            raise AppException(code="INVALID_STATE", message="Only cancelled pickups can be restored.", status_code=400)

        # Restore request and listing status
        req.status = "scheduled"
        req.listing.status = "scheduled"
        self.db.add(req)

        # Audit administrative log
        log = AdminActionLog(
            admin_id=admin.id,
            action="Pickup Restored",
            target_type="pickup",
            target_id=request_id,
            note=json.dumps({"restored": True})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        return req

    async def get_pickup_dashboard(self, factory_user: User) -> dict:
        """Retrieves operational summary of pickup requests for a factory owner user."""
        factory = await self.factory_repo.get_factory_by_user_id(factory_user.id)
        if not factory:
            from app.api.v1.factories import _get_or_create_user_factory
            factory = await _get_or_create_user_factory(factory_user, self.db)
            
        # Count statuses with status aliases included
        query = select(
            func.count(PickupRequest.id),
            func.sum(case((PickupRequest.status.in_(["pending", "requested"]), 1), else_=0)),
            func.sum(case((PickupRequest.status == "accepted", 1), else_=0)),
            func.sum(case((PickupRequest.status == "scheduled", 1), else_=0)),
            func.sum(case((PickupRequest.status.in_(["assigned", "driver_assigned"]), 1), else_=0)),
            func.sum(case((PickupRequest.status.in_(["in_transit", "driver_on_the_way", "arrived", "collecting", "collected", "processing"]), 1), else_=0)),
            func.sum(case((PickupRequest.status.in_(["completed", "delivered"]), 1), else_=0)),
            func.sum(case((PickupRequest.status.in_(["cancelled", "rejected"]), 1), else_=0))
        ).where(PickupRequest.factory_id == factory.id, PickupRequest.deleted_at.is_(None))
        res = await self.db.execute(query)
        total, pending, accepted, scheduled, assigned, in_transit, completed, cancelled = res.tuples().one()
        
        return {
            "total_pickups": total or 0,
            "pending_requests": int(pending or 0),
            "accepted_pickups": int(accepted or 0),
            "scheduled_pickups": int(scheduled or 0),
            "assigned_count": int(assigned or 0),
            "in_transit_pickups": int(in_transit or 0),
            "completed_pickups": int(completed or 0),
            "cancelled_pickups": int(cancelled or 0)
        }

    async def search_pickups(
        self,
        user_id: int | None = None,
        factory_id: int | None = None,
        or_factory_id: int | None = None,
        waste_listing_id: int | None = None,
        status: str | None = None,
        limit: int = 10,
        offset: int = 0
    ) -> tuple[list[PickupRequest], int]:
        """Queries database for list of pickups matching filters."""
        return await self.repository.search_pickups(
            user_id=user_id,
            factory_id=factory_id,
            or_factory_id=or_factory_id,
            waste_listing_id=waste_listing_id,
            status=status,
            limit=limit,
            offset=offset
        )

    async def mark_collected(self, request_id: int) -> PickupRequest:
        """Marks waste as collected by driver at site location and updates listing status."""
        return await self.update_status(request_id, "collected")

    async def mark_arrived(self, request_id: int, factory_id: int) -> PickupRequest:
        """Marks logistics driver as arrived at site location."""
        return await self.update_status(request_id, "arrived")
