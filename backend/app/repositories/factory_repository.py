from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.factory import Factory
from app.models.waste_category import WasteCategory


class FactoryRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_factory_by_id(self, factory_id: int) -> Factory | None:
        """Retrieves a factory by its primary key ID, checking soft deletion."""
        query = select(Factory).where(Factory.id == factory_id, Factory.deleted_at.is_(None))
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def get_factory_by_user_id(self, user_id: int) -> Factory | None:
        """Retrieves a factory owned by a specific user account ID."""
        query = select(Factory).where(Factory.user_id == user_id, Factory.deleted_at.is_(None))
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def register_factory(self, factory: Factory) -> Factory:
        """Saves a new factory record to the database."""
        self.db.add(factory)
        await self.db.flush()
        return factory

    async def update_factory(self, factory: Factory) -> Factory:
        """Saves modifications made to the Factory instance."""
        self.db.add(factory)
        await self.db.flush()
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
        """
        Highly optimized, pagination-supported proximity and filter search query.
        Utilizes MySQL math functions to evaluate driving proximity, sorting closest match first.
        """
        # Base query to fetch active factories
        query = select(Factory).where(Factory.is_active, Factory.deleted_at.is_(None))

        # Join categories if category filter is present
        if category_id is not None:
            query = query.join(Factory.accepted_categories).where(WasteCategory.id == category_id)

        # Apply search text query if present
        if search:
            search_pattern = f"%{search}%"
            query = query.where(
                Factory.name.ilike(search_pattern) |
                Factory.city.ilike(search_pattern) |
                Factory.state.ilike(search_pattern) |
                Factory.address.ilike(search_pattern) |
                Factory.pincode.ilike(search_pattern)
            )

        # Apply simple filters
        if city:
            query = query.where(Factory.city.ilike(f"%{city}%"))
        if state:
            query = query.where(Factory.state.ilike(f"%{state}%"))
        if pincode:
            query = query.where(Factory.pincode == pincode)
        if min_rating is not None:
            query = query.where(Factory.rating >= min_rating)
        if is_verified is not None:
            query = query.where(Factory.is_verified == is_verified)

        # Apply Distance Radius filters if user coordinates are provided
        if user_lat is not None and user_lng is not None:
            # MySQL acos/cos formula for geospatial distance calculation
            lat_rad = func.radians(user_lat)
            lng_rad = func.radians(user_lng)
            
            distance_expression = (
                6371.0 * func.acos(
                    func.cos(lat_rad) * func.cos(func.radians(Factory.latitude)) *
                    func.cos(func.radians(Factory.longitude) - lng_rad) +
                    func.sin(lat_rad) * func.sin(func.radians(Factory.latitude))
                )
            )
            
            # Alias distance column to sort by proximity
            query = query.add_columns(distance_expression.label("distance"))
            
            if radius_km is not None:
                query = query.where(distance_expression <= radius_km)
                
            # Order closest first
            query = query.order_by(distance_expression.asc())
        else:
            # Fallback to rating sorting
            query = query.order_by(Factory.rating.desc(), Factory.name.asc())

        # Execute total count (ignores offset/limit pagination)
        count_query = select(func.count()).select_from(query.subquery())
        total_count_result = await self.db.execute(count_query)
        total_count = total_count_result.scalar_one_or_none() or 0

        # Apply pagination
        query = query.offset(offset).limit(limit)
        
        # Execute query
        result = await self.db.execute(query)
        
        factories = []
        if user_lat is not None and user_lng is not None:
            # Parse result tuples containing (Factory, distance)
            for row in result.all():
                factory = row[0]
                # Inject transient distance attribute for schema builders
                factory.transient_distance = float(row[1]) if row[1] is not None else None
                factories.append(factory)
        else:
            factories = list(result.scalars().all())

        return factories, total_count
