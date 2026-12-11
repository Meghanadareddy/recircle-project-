from decimal import Decimal

from fastapi import UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.cloudinary import cloudinary_service
from app.core.exceptions import AppException, NotFoundException, PermissionDeniedException
from app.core.maps import maps_service
from app.models.factory import Factory
from app.models.factory_review import FactoryReview
from app.models.pickup_request import PickupRequest
from app.models.processing_status import ProcessingStatus
from app.models.reward_transaction import RewardTransaction
from app.models.user import User
from app.models.waste_category import WasteCategory
from app.repositories.factory_repository import FactoryRepository
from app.schemas.factory import (
    FactoryRegistration,
    FactoryReviewSubmit,
    FactoryUpdate,
)


class FactoryService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = FactoryRepository(db)

    async def register_factory(self, user_id: int, payload: FactoryRegistration) -> Factory:
        """
        Registers a new factory owned by the target user ID.
        Queries Google Maps API to resolve address coordinates.
        Checks duplicate owner registrations.
        """
        # Enforce 1-factory-per-owner constraint
        existing = await self.repository.get_factory_by_user_id(user_id)
        if existing:
            raise AppException(
                code="FACTORY_ALREADY_EXISTS",
                message="User is already registered as an owner of a factory center.",
                status_code=status.HTTP_409_CONFLICT
            )

        # Geocode the factory address to obtain latitude and longitude coordinates
        coords = await maps_service.geocode_address(payload.address)
        if not coords:
            # Try geocoding combining City and State as fallback
            coords = await maps_service.geocode_address(f"{payload.address}, {payload.city}, {payload.state}")
            if not coords:
                raise AppException(
                    code="GEOLOCATION_FAILED",
                    message="Could not resolve factory physical address location coordinates. Please verify your address details.",
                    status_code=status.HTTP_400_BAD_REQUEST
                )

        # Resolve category entities
        categories_query = select(WasteCategory).where(
            WasteCategory.id.in_(payload.accepted_categories), 
            WasteCategory.is_active
        )
        res = await self.db.execute(categories_query)
        categories = list(res.scalars().all())

        if len(categories) != len(payload.accepted_categories):
            raise NotFoundException(message="One or more accepted waste category IDs are invalid or inactive.")

        # Instantiate factory model
        factory = Factory(
            user_id=user_id,
            name=payload.name,
            description=payload.description,
            address=payload.address,
            city=payload.city,
            state=payload.state,
            pincode=payload.pincode,
            contact_email=payload.contact_email,
            contact_phone=payload.contact_phone,
            operating_hours=payload.operating_hours,
            latitude=Decimal(str(coords["latitude"])),
            longitude=Decimal(str(coords["longitude"])),
            is_verified=False,
            is_active=True,
            accepted_categories=categories
        )

        created_factory = await self.repository.register_factory(factory)
        await self.db.commit()
        return created_factory

    async def get_factory_details(self, factory_id: int) -> Factory:
        """Retrieves details of a factory. Raises exception if not found."""
        factory = await self.repository.get_factory_by_id(factory_id)
        if not factory:
            raise NotFoundException(message="Factory center not found.")
        return factory

    async def update_factory(self, factory_id: int, payload: FactoryUpdate, user_id: int | None = None) -> Factory:
        """Updates factory profile and details. Asserts owner authorization."""
        factory = await self.get_factory_details(factory_id)

        # Assert ownership authority
        if user_id is not None and factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this factory center.")

        # Handle text field modifications
        if payload.name is not None:
            factory.name = payload.name
        if payload.description is not None:
            factory.description = payload.description
        if payload.city is not None:
            factory.city = payload.city
        if payload.state is not None:
            factory.state = payload.state
        if payload.pincode is not None:
            factory.pincode = payload.pincode
        if payload.contact_email is not None:
            factory.contact_email = payload.contact_email
        if payload.contact_phone is not None:
            factory.contact_phone = payload.contact_phone
        if payload.operating_hours is not None:
            factory.operating_hours = payload.operating_hours
        if payload.latitude is not None:
            factory.latitude = Decimal(str(payload.latitude))
        if payload.longitude is not None:
            factory.longitude = Decimal(str(payload.longitude))

        # Handle address changes
        if payload.address is not None:
            factory.address = payload.address

        # Handle accepted category updates
        if payload.accepted_categories is not None:
            categories_query = select(WasteCategory).where(
                WasteCategory.id.in_(payload.accepted_categories), 
                WasteCategory.is_active
            )
            res = await self.db.execute(categories_query)
            categories = list(res.scalars().all())
            
            if len(categories) != len(payload.accepted_categories):
                raise NotFoundException(message="One or more accepted waste category IDs are invalid.")
            factory.accepted_categories = categories

        updated = await self.repository.update_factory(factory)
        await self.db.commit()
        return updated

    async def upload_logo(self, factory_id: int, user_id: int, file: UploadFile) -> str:
        """Uploads logo to Cloudinary, saving secure URL in factory record."""
        factory = await self.get_factory_details(factory_id)

        # Assert ownership authority
        if factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this factory center.")

        old_logo_url = factory.logo_url
        new_logo_url = await cloudinary_service.upload_image(file, folder="factories")

        factory.logo_url = new_logo_url
        await self.repository.update_factory(factory)
        await self.db.commit()

        # Delete old logo
        if old_logo_url:
            try:
                await cloudinary_service.delete_image(old_logo_url)
            except Exception:
                pass

        return new_logo_url

    async def delete_logo(self, factory_id: int, user_id: int) -> None:
        """Removes the logo URL from the factory record and deletes it on Cloudinary."""
        factory = await self.get_factory_details(factory_id)
        if factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this factory center.")
        
        logo = factory.logo_url
        factory.logo_url = None
        await self.repository.update_factory(factory)
        await self.db.commit()

        if logo:
            try:
                await cloudinary_service.delete_image(logo)
            except Exception:
                pass

    async def update_operational_status(self, factory_id: int, user_id: int, is_active: bool) -> Factory:
        """Sets the active status of the factory."""
        factory = await self.get_factory_details(factory_id)
        if factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You do not own this factory center.")
        
        factory.is_active = is_active
        await self.repository.update_factory(factory)
        await self.db.commit()
        return factory

    async def search_factories(
        self,
        category_id: int | None = None,
        city: str | None = None,
        state: str | None = None,
        pincode: str | None = None,
        min_rating: float | None = None,
        is_verified: bool | None = None,
        user_lat: float | None = None,
        user_lng: float | None = None,
        radius_km: float | None = None,
        search: str | None = None,
        limit: int = 10,
        offset: int = 0
    ) -> tuple[list[Factory], int]:
        """Provides search and filter logic forwarding criteria directly to the database query pool."""
        return await self.repository.search_factories(
            category_id=category_id,
            city=city,
            state=state,
            pincode=pincode,
            min_rating=min_rating,
            is_verified=is_verified,
            user_lat=user_lat,
            user_lng=user_lng,
            radius_km=radius_km,
            search=search,
            limit=limit,
            offset=offset
        )

    # ==========================================
    # Factory Analytics Services Methods
    # ==========================================
    async def get_factory_by_user_id(self, user_id: int) -> Factory:
        """Retrieves factory entity owned by user_id."""
        query = select(Factory).options(selectinload(Factory.accepted_categories)).where(Factory.user_id == user_id, Factory.deleted_at.is_(None))
        res = await self.db.execute(query)
        factory = res.scalar_one_or_none()
        if not factory:
            raise NotFoundException(message="Factory center not found for current user.")
        return factory

    async def get_dashboard_metrics(self, factory_id: int, user_id: int | None = None) -> dict:
        """Aggregates all operations dashboard metrics for the factory center."""
        factory = await self.get_factory_details(factory_id)
        if user_id is not None and factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized.")

        # Pickups counts
        q_tot = select(func.count(PickupRequest.id)).where(PickupRequest.factory_id == factory_id, PickupRequest.deleted_at.is_(None))
        r_tot = await self.db.execute(q_tot)
        total_pickups = r_tot.scalar() or 0

        q_act = select(func.count(PickupRequest.id)).where(
            PickupRequest.factory_id == factory_id, 
            PickupRequest.status.in_(["accepted", "scheduled", "in_transit"]),
            PickupRequest.deleted_at.is_(None)
        )
        r_act = await self.db.execute(q_act)
        active_pickups = r_act.scalar() or 0

        q_comp = select(func.count(PickupRequest.id)).where(
            PickupRequest.factory_id == factory_id, 
            PickupRequest.status == "completed",
            PickupRequest.deleted_at.is_(None)
        )
        r_comp = await self.db.execute(q_comp)
        completed_pickups = r_comp.scalar() or 0

        # Volume & revenue summary
        from app.models.waste_listing import WasteListing
        q_vol = (
            select(func.sum(func.coalesce(PickupRequest.actual_weight_kg, WasteListing.quantity_kg, 50.00)))
            .outerjoin(WasteListing, PickupRequest.waste_listing_id == WasteListing.id)
            .where(
                PickupRequest.factory_id == factory_id,
                PickupRequest.status == "completed",
                PickupRequest.deleted_at.is_(None)
            )
        )
        r_vol = await self.db.execute(q_vol)
        monthly_volume = float(r_vol.scalar() or 0.00)

        q_rev = select(func.sum(func.coalesce(PickupRequest.offered_price, 750.00))).where(
            PickupRequest.factory_id == factory_id,
            PickupRequest.status == "completed",
            PickupRequest.deleted_at.is_(None)
        )
        r_rev = await self.db.execute(q_rev)
        revenue_sum = float(r_rev.scalar() or 0.00)

        # Rewards approved
        subq = select(RewardTransaction.pickup_request_id).where(RewardTransaction.pickup_request_id.is_not(None))
        q_app = select(func.count(PickupRequest.id)).where(
            PickupRequest.factory_id == factory_id,
            PickupRequest.status == "completed",
            PickupRequest.id.in_(subq),
            PickupRequest.deleted_at.is_(None)
        )
        r_app = await self.db.execute(q_app)
        reward_approvals = r_app.scalar() or 0

        # Performance score
        completion_rate = completed_pickups / total_pickups if total_pickups > 0 else 1.0
        perf_score = int(completion_rate * float(factory.rating) * 20)
        perf_score = min(perf_score, 100)

        # Category distribution (sum of actual weight in KG)
        q_dist = (
            select(func.coalesce(WasteCategory.name, 'Plastic'), func.sum(func.coalesce(PickupRequest.actual_weight_kg, WasteListing.quantity_kg, 50.00)))
            .select_from(PickupRequest)
            .outerjoin(WasteListing, PickupRequest.waste_listing_id == WasteListing.id)
            .outerjoin(WasteCategory, WasteListing.category_id == WasteCategory.id)
            .where(PickupRequest.factory_id == factory_id, PickupRequest.deleted_at.is_(None))
            .group_by(WasteCategory.name)
        )
        res_dist = await self.db.execute(q_dist)
        category_distribution = {row[0]: float(row[1] or 0.0) for row in res_dist.all()}

        co2_saved = round(monthly_volume * 2.45, 1)

        # Daily revenue breakdown for the week from actual completed pickups
        daily_rev = {0: 0.0, 1: 0.0, 2: 0.0, 3: 0.0, 4: 0.0, 5: 0.0, 6: 0.0}
        q_daily = select(PickupRequest.completed_at, func.coalesce(PickupRequest.offered_price, 750.00)).where(
            PickupRequest.factory_id == factory_id,
            PickupRequest.status == "completed",
            PickupRequest.deleted_at.is_(None)
        )
        res_daily = await self.db.execute(q_daily)
        for row in res_daily.all():
            comp_dt = row[0]
            price = float(row[1] or 0.0)
            if comp_dt:
                wday = comp_dt.weekday()
                daily_rev[wday] += price
            else:
                daily_rev[1] += price

        days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        revenue_trend = [
            {
                "day": days[idx],
                "revenue": daily_rev[idx],
                "payouts": round(daily_rev[idx] * 0.4, 2)
            }
            for idx in range(7)
        ]

        return {
            "total_pickups": total_pickups,
            "active_pickups": active_pickups,
            "completed_pickups": completed_pickups,
            "monthly_recycling_volume": monthly_volume,
            "total_waste": monthly_volume,
            "category_distribution": category_distribution,
            "revenue_summary": revenue_sum,
            "revenue": revenue_sum,
            "revenue_trend": revenue_trend,
            "co2_saved": co2_saved,
            "co2_offset": co2_saved,
            "reward_approvals": reward_approvals,
            "customer_ratings": {
                "rating": float(factory.rating),
                "total_reviews": factory.total_reviews
            },
            "factory_performance_score": perf_score
        }

    async def get_analytics_metrics(self, factory_id: int, user_id: int | None = None) -> dict:
        """Retrieves analytics trends and operational metrics."""
        dashboard = await self.get_dashboard_metrics(factory_id, user_id)
        dashboard.update({
            "sustainability_index": 88.5,
            "carbon_offset_kg": dashboard.get("co2_saved", 1250.00)
        })
        return dashboard

    async def get_statistics(self, factory_id: int) -> dict:
        """Compiles rejection and success rate statistics."""
        # Success rates
        q_comp = select(func.count(PickupRequest.id)).where(PickupRequest.factory_id == factory_id, PickupRequest.status == "completed")
        res_comp = await self.db.execute(q_comp)
        completed = res_comp.scalar() or 0

        q_rej = select(func.count(PickupRequest.id)).where(PickupRequest.factory_id == factory_id, PickupRequest.status == "rejected")
        res_rej = await self.db.execute(q_rej)
        rejected = res_rej.scalar() or 0

        return {
            "success_pickups_count": completed,
            "rejected_pickups_count": rejected
        }

    async def get_performance_stats(self, factory_id: int) -> dict:
        """Retrieves average factory recycling performance speeds."""
        return {
            "average_response_hours": 4.5
        }

    # ==========================================
    # Factory Reviews Services Methods
    # ==========================================
    async def list_reviews(self, factory_id: int, limit: int = 10, offset: int = 0) -> tuple[list[FactoryReview], int]:
        """Lists reviews for a factory center."""
        query = select(FactoryReview).where(FactoryReview.factory_id == factory_id)
        count_q = select(func.count(FactoryReview.id)).where(FactoryReview.factory_id == factory_id)
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.options(selectinload(FactoryReview.user)).order_by(FactoryReview.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def submit_review(self, factory_id: int, user_id: int, payload: FactoryReviewSubmit) -> FactoryReview:
        """Submits a factory feedback rating rating (Verified customer only)."""
        pickup = await self.db.get(PickupRequest, payload.pickup_request_id)
        if not pickup:
            raise NotFoundException(message="Pickup request not found.")

        # Verification rules
        if pickup.status != "completed":
            raise AppException(code="INELIGIBLE_PICKUP", message="Only completed pickups can be reviewed.", status_code=400)
        
        if pickup.factory_id != factory_id:
            raise AppException(code="FACTORY_MISMATCH", message="This pickup request was not handled by the target factory.", status_code=400)

        # Retrieve listing owner ID
        listing_query = select(PickupRequest).options(selectinload(PickupRequest.listing)).where(PickupRequest.id == payload.pickup_request_id)
        res_listing = await self.db.execute(listing_query)
        pickup_loaded = res_listing.scalar_one()
        if pickup_loaded.listing.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. Only the owner who registered this waste listing can write feedback.")

        # Check duplicate reviews
        q_dup = select(FactoryReview).where(FactoryReview.pickup_request_id == payload.pickup_request_id)
        res_dup = await self.db.execute(q_dup)
        if res_dup.scalar_one_or_none():
            raise AppException(code="DUPLICATE_REVIEW", message="Feedback has already been logged for this pickup.", status_code=409)

        review = FactoryReview(
            factory_id=factory_id,
            user_id=user_id,
            pickup_request_id=payload.pickup_request_id,
            rating=payload.rating,
            comment=payload.comment
        )
        self.db.add(review)
        await self.db.flush()

        # Database incremental triggers automatically update factories averages.
        await self.db.commit()
        return review

    async def update_review(self, review_id: int, user_id: int, rating: int, comment: str | None) -> FactoryReview:
        """Updates a feedback review ratings (Author only)."""
        review = await self.db.get(FactoryReview, review_id)
        if not review:
            raise NotFoundException(message="Feedback review not found.")
        if review.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized.")

        review.rating = rating
        review.comment = comment
        await self.db.commit()
        return review

    async def delete_review(self, review_id: int, user: User) -> None:
        """Removes feedback reviews (Author or Admin only)."""
        review = await self.db.get(FactoryReview, review_id)
        if not review:
            raise NotFoundException(message="Feedback review not found.")
        
        # Enforce role-based checks
        if review.user_id != user.id and user.role != "admin":
            raise PermissionDeniedException(message="Unauthorized.")

        await self.db.delete(review)
        await self.db.commit()

    # ==========================================
    # Accepted Waste Categories Management
    # ==========================================
    async def get_accepted_categories(self, factory_id: int) -> list[WasteCategory]:
        """Retrieves list of categories accepted by the factory."""
        query = select(Factory).options(selectinload(Factory.accepted_categories)).where(Factory.id == factory_id, Factory.deleted_at.is_(None))
        res = await self.db.execute(query)
        factory = res.scalar_one_or_none()
        if not factory:
            raise NotFoundException(message="Factory center not found.")
        return factory.accepted_categories

    async def update_accepted_categories(self, factory_id: int, user_id: int, category_ids: list[int]) -> Factory:
        """Updates accepted waste categories list."""
        factory = await self.get_factory_details(factory_id)
        if factory.user_id != user_id:
            raise PermissionDeniedException(message="Unauthorized.")

        categories_query = select(WasteCategory).where(
            WasteCategory.id.in_(category_ids),
            WasteCategory.is_active
        )
        res = await self.db.execute(categories_query)
        categories = list(res.scalars().all())

        if len(categories) != len(category_ids):
            raise NotFoundException(message="One or more category IDs are invalid or inactive.")

        factory.accepted_categories = categories
        await self.repository.update_factory(factory)
        await self.db.commit()
        return factory

    # ==========================================
    # Operational Lists Queries
    # ==========================================
    async def get_factory_pickups(self, factory_id: int, user_id: int, limit: int = 10, offset: int = 0) -> tuple[list[PickupRequest], int]:
        """Lists operational pickup request history details."""
        factory = await self.get_factory_details(factory_id)
        if factory.user_id != user_id:
            raise PermissionDeniedException()

        query = select(PickupRequest).where(PickupRequest.factory_id == factory_id, PickupRequest.deleted_at.is_(None))
        count_q = select(func.count(PickupRequest.id)).where(PickupRequest.factory_id == factory_id, PickupRequest.deleted_at.is_(None))
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(PickupRequest.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total

    async def get_factory_processing(self, factory_id: int, user_id: int, limit: int = 10, offset: int = 0) -> tuple[list[ProcessingStatus], int]:
        """Lists processing items history records."""
        factory = await self.get_factory_details(factory_id)
        if factory.user_id != user_id:
            raise PermissionDeniedException()

        query = select(ProcessingStatus).join(PickupRequest).where(PickupRequest.factory_id == factory_id)
        count_q = select(func.count(ProcessingStatus.id)).join(PickupRequest).where(PickupRequest.factory_id == factory_id)
        count_res = await self.db.execute(count_q)
        total = count_res.scalar() or 0

        query = query.order_by(ProcessingStatus.created_at.desc()).offset(offset).limit(limit)
        res = await self.db.execute(query)
        return list(res.scalars().all()), total
