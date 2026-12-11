from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.waste_category import WasteCategory
from app.models.waste_listing import WasteListing


class CategoryRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_category_by_id(self, category_id: int) -> WasteCategory | None:
        """Retrieves a waste category by its primary key ID."""
        query = select(WasteCategory).where(WasteCategory.id == category_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def get_category_by_slug(self, slug: str) -> WasteCategory | None:
        """Retrieves an active waste category by its unique text slug."""
        query = select(WasteCategory).where(WasteCategory.slug == slug)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def get_category_by_name(self, name: str) -> WasteCategory | None:
        """Retrieves a waste category by name (exact match)."""
        query = select(WasteCategory).where(WasteCategory.name == name)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()

    async def list_active_categories(self) -> list[WasteCategory]:
        """Lists active categories visible to the public, ordered by display order."""
        query = (
            select(WasteCategory)
            .where(WasteCategory.is_active)
            .order_by(WasteCategory.display_order.asc(), WasteCategory.name.asc())
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def search_categories(
        self,
        keyword: str | None = None,
        slug: str | None = None,
        is_active: bool | None = None,
        page: int = 1,
        limit: int = 10
    ) -> list[WasteCategory]:
        """Performs optimized filtering, sorting, and pagination on master categories data."""
        offset = (page - 1) * limit
        query = select(WasteCategory)
        
        if keyword:
            query = query.where(
                or_(
                    WasteCategory.name.ilike(f"%{keyword}%"),
                    WasteCategory.description.ilike(f"%{keyword}%")
                )
            )
        if slug:
            query = query.where(WasteCategory.slug == slug)
        if is_active is not None:
            query = query.where(WasteCategory.is_active == is_active)
            
        query = query.order_by(WasteCategory.display_order.asc(), WasteCategory.name.asc()).offset(offset).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_popular_categories(self, limit: int = 5) -> list[WasteCategory]:
        """Retrieves waste categories most frequently used in active/completed waste listings."""
        query = (
            select(WasteCategory)
            .outerjoin(WasteListing, WasteCategory.id == WasteListing.category_id)
            .where(WasteCategory.is_active)
            .group_by(WasteCategory.id)
            .order_by(func.count(WasteListing.id).desc())
            .limit(limit)
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def create_category(self, category: WasteCategory) -> WasteCategory:
        """Inserts a new waste category master record."""
        self.db.add(category)
        await self.db.flush()
        return category

    async def update_category(self, category: WasteCategory) -> WasteCategory:
        """Saves modifications made to a waste category record."""
        self.db.add(category)
        await self.db.flush()
        return category
