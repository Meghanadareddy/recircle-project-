import json
from datetime import date
from decimal import Decimal

from fastapi import UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.cloudinary import cloudinary_service
from app.core.exceptions import AppException, NotFoundException, PermissionDeniedException
from app.core.logger import logger
from app.core.maps import maps_service
from app.models.admin_action_log import AdminActionLog
from app.models.factory import Factory
from app.models.user import User
from app.models.waste_listing import WasteListing
from app.repositories.admin_repository import AdminRepository
from app.repositories.category_repository import CategoryRepository
from app.repositories.waste_repository import WasteRepository
from app.schemas.waste import (
    ImageReorderRequest,
    ListingStatusUpdate,
    WasteListingCreate,
    WasteListingUpdate,
)


class WasteService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = WasteRepository(db)
        self.category_repo = CategoryRepository(db)
        self.admin_repository = AdminRepository(db)

    async def get_listing(self, listing_id: int) -> WasteListing:
        """Retrieves waste listing details. Raises exception if not found."""
        listing = await self.repository.get_listing_by_id(listing_id)
        if not listing:
            raise NotFoundException(message="Waste listing not found.")
        return listing

    async def create_listing(self, user_id: int, payload: WasteListingCreate) -> WasteListing:
        """
        Creates a new recyclable waste listing.
        Geocodes pickup address and asserts valid category references.
        """
        # Verify category exists and is active
        category = await self.category_repo.get_category_by_id(payload.category_id)
        if not category or not category.is_active:
            raise NotFoundException(message="Selected waste category is invalid or inactive.")

        # Geocode pickup address or use provided coordinates
        coords = None
        if payload.pickup_latitude is not None and payload.pickup_longitude is not None:
            coords = {
                "latitude": float(payload.pickup_latitude),
                "longitude": float(payload.pickup_longitude),
            }
        else:
            coords = await maps_service.geocode_address(payload.pickup_address)
            if not coords and payload.pickup_city:
                coords = await maps_service.geocode_address(f"{payload.pickup_address}, {payload.pickup_city}")
            if not coords and payload.pickup_city:
                coords = await maps_service.geocode_address(payload.pickup_city)
            if not coords:
                # Default fallback coordinates for Mumbai city center
                coords = {"latitude": 19.0760, "longitude": 72.8777}

        rate = Decimal("10.00")
        if category and getattr(category, "reward_rate", None) is not None and category.reward_rate > 0:
            rate = category.reward_rate
        
        calc_reward_points = int(payload.quantity_kg * rate)
        if calc_reward_points <= 0:
            calc_reward_points = int(payload.quantity_kg * 10)

        listing = WasteListing(
            user_id=user_id,
            category_id=payload.category_id,
            title=payload.title,
            description=payload.description,
            quantity_kg=payload.quantity_kg,
            quantity_unit=payload.quantity_unit,
            status="active",  # Default to active so listing is immediately visible for collection requests
            pickup_address=payload.pickup_address,
            pickup_latitude=Decimal(str(coords["latitude"])),
            pickup_longitude=Decimal(str(coords["longitude"])),
            pickup_city=payload.pickup_city,
            preferred_pickup_date=payload.preferred_pickup_date,
            preferred_time_slot=payload.preferred_time_slot,
            images=[],
            reward_points_earned=calc_reward_points,
            notes=payload.notes
        )

        created = await self.repository.create_listing(listing)
        
        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Listing Created",
            target_type="listing",
            target_id=created.id,
            note=json.dumps({"title": created.title, "quantity_kg": float(created.quantity_kg)})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        
        logger.info("Recycling waste listing created", listing_id=created.id, user_id=user_id)
        return created

    async def update_listing(self, listing_id: int, user_id: int, payload: WasteListingUpdate) -> WasteListing:
        """
        Updates waste listing details.
        Asserts owner authority and validates status transition rules (draft/active only).
        """
        listing = await self.get_listing(listing_id)

        # Assert ownership
        if listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this listing.")

        # Validate status logic
        if listing.status not in ["draft", "active"]:
            raise AppException(
                code="INVALID_STATE",
                message=f"Listing details cannot be updated while in '{listing.status}' state.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Handle simple fields updates
        if payload.title is not None:
            listing.title = payload.title
        if payload.description is not None:
            listing.description = payload.description
        if payload.quantity_unit is not None:
            listing.quantity_unit = payload.quantity_unit
        if payload.quantity_kg is not None:
            listing.quantity_kg = payload.quantity_kg
        if payload.pickup_city is not None:
            listing.pickup_city = payload.pickup_city
        if payload.preferred_pickup_date is not None:
            listing.preferred_pickup_date = payload.preferred_pickup_date
        if payload.preferred_time_slot is not None:
            listing.preferred_time_slot = payload.preferred_time_slot
        if payload.notes is not None:
            listing.notes = payload.notes

        # Handle category modification
        if payload.category_id is not None:
            category = await self.category_repo.get_category_by_id(payload.category_id)
            if not category or not category.is_active:
                raise NotFoundException(message="Selected waste category is invalid or inactive.")
            listing.category_id = payload.category_id

        # Handle address modification (requires geocoding)
        if payload.pickup_address is not None and payload.pickup_address != listing.pickup_address:
            listing.pickup_address = payload.pickup_address
            coords = await maps_service.geocode_address(payload.pickup_address)
            if coords:
                listing.pickup_latitude = Decimal(str(coords["latitude"]))
                listing.pickup_longitude = Decimal(str(coords["longitude"]))

        updated = await self.repository.update_listing(listing)

        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Listing Updated",
            target_type="listing",
            target_id=listing_id,
            note=json.dumps({"title": updated.title})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        
        logger.info("Waste listing updated", listing_id=listing_id, user_id=user_id)
        return updated

    async def delete_listing(self, listing_id: int, user_id: int) -> None:
        """Deletes a listing. Enforces status constraint: draft only."""
        listing = await self.get_listing(listing_id)

        # Assert ownership
        if listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this listing.")

        # Enforce draft status restriction
        if listing.status != "draft":
            raise AppException(
                code="INVALID_STATE",
                message=f"Only draft listings can be deleted. Current status: '{listing.status}'",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Soft delete listing
        await self.repository.delete_listing(listing)

        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Listing Cancelled",
            target_type="listing",
            target_id=listing_id,
            note=json.dumps({"deleted": True})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        
        # Cleanup uploaded images in background
        for url in listing.images:
            try:
                await cloudinary_service.delete_image(url)
            except Exception:
                pass

        logger.info("Waste listing deleted", listing_id=listing_id, user_id=user_id)

    async def cancel_listing(self, listing_id: int, user_id: int) -> WasteListing:
        """Cancels an active or draft waste listing."""
        listing = await self.get_listing(listing_id)

        # Assert ownership
        if listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this listing.")

        # Transition validation
        if listing.status not in ["draft", "active"]:
            raise AppException(
                code="INVALID_STATUS_TRANSITION",
                message=f"Cannot transition listing status from '{listing.status}' to 'cancelled'.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        listing.status = "cancelled"
        updated = await self.repository.update_listing(listing)

        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Listing Cancelled",
            target_type="listing",
            target_id=listing_id,
            note=json.dumps({"status": "cancelled"})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        
        logger.info("Waste listing cancelled", listing_id=listing_id, user_id=user_id)
        return updated

    async def update_status(self, listing_id: int, user_id: int, payload: ListingStatusUpdate) -> WasteListing:
        """Transitions listing status directly where permitted."""
        listing = await self.get_listing(listing_id)

        # Assert ownership
        if listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this listing.")

        # Validate transition states
        if payload.status == "active" and listing.status != "draft":
            raise AppException(code="INVALID_STATE", message="Only draft listings can be published active.", status_code=400)
        if payload.status == "cancelled" and listing.status not in ["draft", "active"]:
            raise AppException(code="INVALID_STATE", message="Cannot cancel listings in scheduled or completed states.", status_code=400)

        listing.status = payload.status
        updated = await self.repository.update_listing(listing)

        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Status Changed",
            target_type="listing",
            target_id=listing_id,
            note=json.dumps({"status": payload.status})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        return updated

    async def upload_images(self, listing_id: int, user_id: int, files: list[UploadFile]) -> WasteListing:
        """
        Uploads multiple images to Cloudinary for a specific listing (max 5).
        Rolls back successfully uploaded files if one fails during execution (Atomic safety).
        """
        listing = await self.get_listing(listing_id)

        # Assert ownership
        if listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this listing.")

        # Enforce state boundary
        if listing.status not in ["draft", "active"]:
            raise AppException(
                code="INVALID_STATE",
                message="Cannot attach images to a scheduled or completed listing.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Enforce quantity threshold
        if len(listing.images) + len(files) > 5:
            raise AppException(
                code="MAX_IMAGES_EXCEEDED",
                message=f"Cannot upload more than 5 images. Current count: {len(listing.images)}",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        uploaded_urls = []
        try:
            for file in files:
                url = await cloudinary_service.upload_image(file, folder="waste_listings")
                uploaded_urls.append(url)
        except Exception as e:
            # Atomic rollback: delete already uploaded images to prevent orphan files
            logger.error("Batch image upload failed. Initiating atomic rollback deletion.", error=str(e))
            for url in uploaded_urls:
                try:
                    await cloudinary_service.delete_image(url)
                except Exception:
                    pass
            raise e

        # Append new images and save
        listing.images = listing.images + uploaded_urls
        updated = await self.repository.update_listing(listing)

        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Images Uploaded",
            target_type="listing",
            target_id=listing_id,
            note=json.dumps({"count": len(files)})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        return updated

    async def remove_image(self, listing_id: int, user_id: int, image_url: str) -> WasteListing:
        """Removes a specific image url from the listing, releasing Cloudinary assets."""
        listing = await self.get_listing(listing_id)

        # Assert ownership
        if listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this listing.")

        if listing.status not in ["draft", "active"]:
            raise AppException(
                code="INVALID_STATE",
                message="Cannot edit images in completed or scheduled states.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        if image_url not in listing.images:
            raise NotFoundException(message="Selected image URL does not exist on this listing.")

        # Remove image URL from list
        new_images = [url for url in listing.images if url != image_url]
        listing.images = new_images
        
        updated = await self.repository.update_listing(listing)

        # Log to audit trail
        log = AdminActionLog(
            admin_id=user_id,
            action="Images Removed",
            target_type="listing",
            target_id=listing_id,
            note=json.dumps({"image_url": image_url})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()

        # Delete image from Cloudinary
        try:
            await cloudinary_service.delete_image(image_url)
        except Exception:
            pass
        return updated

    async def reorder_images(self, listing_id: int, user_id: int, payload: ImageReorderRequest) -> WasteListing:
        """Changes ordering arrangement of images list (Owner only)."""
        listing = await self.get_listing(listing_id)

        # Assert ownership
        if listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this listing.")

        # Verify state
        if listing.status not in ["draft", "active"]:
            raise AppException(code="INVALID_STATE", message="Cannot reorder images of scheduled or completed listings.", status_code=400)

        # Enforce that all items are in current list
        if set(payload.images) != set(listing.images) or len(payload.images) != len(listing.images):
            raise AppException(code="INVALID_IMAGES_LIST", message="Ordered list does not match existing listing images.", status_code=400)

        listing.images = payload.images
        updated = await self.repository.update_listing(listing)
        await self.db.commit()
        return updated

    async def get_nearby_listings(
        self,
        factory_user: User,
        radius_km: float | None = 50.0,
        limit: int = 10,
        offset: int = 0
    ) -> tuple[list[WasteListing], int]:
        """Lists active available listings sorted by proximity distance from target factory coordinates."""
        # Find factory details
        query = select(Factory).where(Factory.user_id == factory_user.id)
        res = await self.db.execute(query)
        factory = res.scalar_one_or_none()
        if not factory:
            raise NotFoundException(message="Factory profile not found.")

        return await self.repository.search_listings(
            status="active",
            user_lat=float(factory.latitude),
            user_lng=float(factory.longitude),
            radius_km=radius_km,
            limit=limit,
            offset=offset
        )

    async def get_recommended_listings(
        self,
        factory_user: User,
        limit: int = 10,
        offset: int = 0
    ) -> tuple[list[WasteListing], int]:
        """Recommends active listings based on categories the factory accepts."""
        # Fetch factory profile along with its accepted waste categories
        query = select(Factory).where(Factory.user_id == factory_user.id)
        res = await self.db.execute(query)
        factory = res.scalar_one_or_none()
        if not factory:
            raise NotFoundException(message="Factory profile not found.")

        # Get accepted category IDs
        # To avoid lazy load, select them from factory_waste_categories junction table
        from sqlalchemy import text
        junction_query = text("SELECT category_id FROM factory_waste_categories WHERE factory_id = :fid")
        junction_res = await self.db.execute(junction_query, {"fid": factory.id})
        category_ids = [row[0] for row in junction_res.all()]

        if not category_ids:
            return [], 0

        # Query active listings filtering by these categories
        # Let's search them using the repository
        listings = []
        total = 0
        for cid in category_ids:
            chunk, count = await self.repository.search_listings(
                category_id=cid,
                status="active",
                limit=limit,
                offset=offset
            )
            listings.extend(chunk)
            total += count

        # Sort chronologically, newest first and slice to limit
        listings.sort(key=lambda x: x.created_at, reverse=True)
        return listings[offset : offset + limit], total

    async def search_listings(
        self,
        category_id: int | None = None,
        status: str | None = None,
        city: str | None = None,
        user_id: int | None = None,
        min_date: date | None = None,
        max_date: date | None = None,
        min_qty: float | None = None,
        max_qty: float | None = None,
        user_lat: float | None = None,
        user_lng: float | None = None,
        radius_km: float | None = None,
        limit: int = 10,
        offset: int = 0
    ) -> tuple[list[WasteListing], int]:
        """Queries and pagination search logic wrapper."""
        return await self.repository.search_listings(
            category_id=category_id,
            status=status,
            city=city,
            user_id=user_id,
            min_date=min_date,
            max_date=max_date,
            min_qty=min_qty,
            max_qty=max_qty,
            user_lat=user_lat,
            user_lng=user_lng,
            radius_km=radius_km,
            limit=limit,
            offset=offset
        )
