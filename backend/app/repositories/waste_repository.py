from datetime import date, datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.waste_listing import WasteListing


class WasteRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_listing_by_id(self, listing_id: int) -> WasteListing | None:
        """
        Retrieves details of a waste listing by its ID, checking soft deletion.
        Eagerly loads owner and category objects to prevent N+1 queries.
        """
        query = (
            select(WasteListing)
            .where(WasteListing.id == listing_id, WasteListing.deleted_at.is_(None))
            .options(
                selectinload(WasteListing.owner),
                selectinload(WasteListing.category)
            )
        )
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def create_listing(self, listing: WasteListing) -> WasteListing:
        """Inserts a new waste listing record."""
        self.db.add(listing)
        await self.db.flush()
        # Eager load relationships for return value serialization
        query = select(WasteListing).where(WasteListing.id == listing.id).options(
            selectinload(WasteListing.owner),
            selectinload(WasteListing.category)
        )
        res = await self.db.execute(query)
        return res.scalar_one()

    async def update_listing(self, listing: WasteListing) -> WasteListing:
        """Saves modifications made to a waste listing."""
        self.db.add(listing)
        await self.db.flush()
        return listing

    async def delete_listing(self, listing: WasteListing) -> None:
        """Applies soft-delete timestamp and sets status to cancelled."""
        listing.status = "cancelled"
        listing.deleted_at = datetime.utcnow()
        self.db.add(listing)
        await self.db.flush()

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
        """
        Retrieves waste listings filtered by parameters.
        Computes proximity geodistance using MySQL math if client coordinates are provided.
        Eager loads category and owner profile models.
        """
        # Base query
        query = select(WasteListing).where(WasteListing.deleted_at.is_(None)).options(
            selectinload(WasteListing.category),
            selectinload(WasteListing.owner)
        )

        # Filters
        if category_id is not None:
            query = query.where(WasteListing.category_id == category_id)
        if status:
            if "," in status:
                statuses = [s.strip() for s in status.split(",") if s.strip()]
                query = query.where(WasteListing.status.in_(statuses))
            elif status.lower() in ["created", "draft"]:
                query = query.where(WasteListing.status.in_(["created", "draft"]))
            elif status.lower() in ["requested", "pending"]:
                query = query.where(WasteListing.status.in_(["requested", "pending"]))
            else:
                query = query.where(WasteListing.status == status)
        if city:
            query = query.where(WasteListing.pickup_city.ilike(f"%{city}%"))
        if user_id is not None:
            query = query.where(WasteListing.user_id == user_id)
        if min_date:
            query = query.where(WasteListing.created_at >= min_date)
        if max_date:
            query = query.where(WasteListing.created_at <= max_date)
        if min_qty is not None:
            query = query.where(WasteListing.quantity_kg >= min_qty)
        if max_qty is not None:
            query = query.where(WasteListing.quantity_kg <= max_qty)

        # Proximity Radius Filters
        if user_lat is not None and user_lng is not None:
            lat_rad = func.radians(user_lat)
            lng_rad = func.radians(user_lng)
            
            distance_expression = (
                6371.0 * func.acos(
                    func.cos(lat_rad) * func.cos(func.radians(WasteListing.pickup_latitude)) *
                    func.cos(func.radians(WasteListing.pickup_longitude) - lng_rad) +
                    func.sin(lat_rad) * func.sin(func.radians(WasteListing.pickup_latitude))
                )
            )
            
            query = query.add_columns(distance_expression.label("distance"))
            
            if radius_km is not None:
                query = query.where(distance_expression <= radius_km)
                
            query = query.order_by(distance_expression.asc())
        else:
            query = query.order_by(WasteListing.created_at.desc())

        # Total Count
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await self.db.execute(count_query)
        total = count_res.scalar_one_or_none() or 0

        # Paginate query
        query = query.offset(offset).limit(limit)
        result = await self.db.execute(query)
        
        listings = []
        if user_lat is not None and user_lng is not None:
            for row in result.all():
                listing = row[0]
                listing.transient_distance = float(row[1]) if row[1] is not None else None
                listings.append(listing)
        else:
            listings = list(result.scalars().all())

        return listings, total
