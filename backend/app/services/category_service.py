import json

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppException, NotFoundException
from app.models.admin_action_log import AdminActionLog
from app.models.user import User
from app.models.waste_category import WasteCategory
from app.models.waste_listing import WasteListing
from app.repositories.admin_repository import AdminRepository
from app.repositories.category_repository import CategoryRepository
from app.schemas.waste import (
    CategoryCreateSchema,
    CategoryUpdateSchema,
)


class CategoryService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = CategoryRepository(db)
        self.admin_repository = AdminRepository(db)

    async def list_active_categories(self) -> list[WasteCategory]:
        """Lists active categories visible to the public."""
        return await self.repository.list_active_categories()

    async def get_category(self, category_id: int) -> WasteCategory:
        """Retrieves details of a specific category ID. Raises exception if not found."""
        category = await self.repository.get_category_by_id(category_id)
        if not category:
            raise NotFoundException(message="Waste category not found.")
        return category

    async def get_popular_categories(self) -> list[WasteCategory]:
        """Retrieves popular waste categories based on usage listing metrics."""
        return await self.repository.get_popular_categories()

    async def search_categories(
        self,
        keyword: str | None = None,
        slug: str | None = None,
        is_active: bool | None = None,
        page: int = 1,
        limit: int = 10
    ) -> list[WasteCategory]:
        """Runs optimized search filter queries on waste categories metadata."""
        return await self.repository.search_categories(keyword, slug, is_active, page, limit)

    async def create_category(self, admin: User, payload: CategoryCreateSchema) -> WasteCategory:
        """Creates a new waste category master record (Admin only)."""
        # Validate uniqueness of name and slug
        existing_name = await self.repository.get_category_by_name(payload.name)
        if existing_name:
            raise AppException(
                code="DUPLICATE_CATEGORY",
                message=f"Category with name '{payload.name}' already exists.",
                status_code=400
            )
        existing_slug = await self.repository.get_category_by_slug(payload.slug)
        if existing_slug:
            raise AppException(
                code="DUPLICATE_SLUG",
                message=f"Category with slug '{payload.slug}' already exists.",
                status_code=400
            )

        category = WasteCategory(
            name=payload.name,
            slug=payload.slug,
            icon_url=payload.icon_url,
            description=payload.description,
            reward_rate=payload.reward_rate,
            display_order=payload.display_order,
            is_active=True
        )
        await self.repository.create_category(category)
        
        # Write to admin governance log
        log = AdminActionLog(
            admin_id=admin.id,
            action="Category Created",
            target_type="category",
            target_id=category.id,
            note=json.dumps({"name": category.name, "reward_rate": float(category.reward_rate)})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        return category

    async def update_category(self, admin: User, category_id: int, payload: CategoryUpdateSchema) -> WasteCategory:
        """Modifies category information metadata and rates (Admin only)."""
        category = await self.get_category(category_id)

        old_values = {
            "name": category.name,
            "slug": category.slug,
            "reward_rate": float(category.reward_rate),
            "display_order": category.display_order,
        }

        # Validate duplicates if name/slug are changing
        if payload.name and payload.name != category.name:
            existing = await self.repository.get_category_by_name(payload.name)
            if existing:
                raise AppException(code="DUPLICATE_CATEGORY", message="Category name already exists.", status_code=400)
            category.name = payload.name

        if payload.slug and payload.slug != category.slug:
            existing = await self.repository.get_category_by_slug(payload.slug)
            if existing:
                raise AppException(code="DUPLICATE_SLUG", message="Category slug already exists.", status_code=400)
            category.slug = payload.slug

        if payload.icon_url is not None:
            category.icon_url = payload.icon_url
        if payload.description is not None:
            category.description = payload.description
        if payload.reward_rate is not None:
            category.reward_rate = payload.reward_rate
        if payload.display_order is not None:
            category.display_order = payload.display_order

        await self.repository.update_category(category)

        # Audit administrative log
        new_values = {
            "name": category.name,
            "slug": category.slug,
            "reward_rate": float(category.reward_rate),
            "display_order": category.display_order,
        }
        log = AdminActionLog(
            admin_id=admin.id,
            action="Category Updated",
            target_type="category",
            target_id=category.id,
            note=json.dumps({"before": old_values, "after": new_values})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        return category

    async def update_category_status(self, admin: User, category_id: int, is_active: bool) -> WasteCategory:
        """Activates or deactivates category state visibility (Admin only)."""
        category = await self.get_category(category_id)
        
        old_status = category.is_active
        category.is_active = is_active
        await self.repository.update_category(category)

        # Audit administrative log
        log = AdminActionLog(
            admin_id=admin.id,
            action="Category Activated" if is_active else "Category Deactivated",
            target_type="category",
            target_id=category.id,
            note=json.dumps({"before": old_status, "after": is_active})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
        return category

    async def archive_category(self, admin: User, category_id: int) -> None:
        """Archiving category prevents future selection on listings (Admin only)."""
        # Ensure category is not referenced by existing active or scheduled waste listings
        query = select(func.count(WasteListing.id)).where(
            WasteListing.category_id == category_id,
            WasteListing.deleted_at.is_(None),
            WasteListing.status.in_(["active", "requested", "scheduled"])
        )
        res = await self.db.execute(query)
        count = res.scalar() or 0
        if count > 0:
            raise AppException(
                code="CATEGORY_IN_USE",
                message="Cannot archive category: referenced by active listings.",
                status_code=400
            )

        category = await self.get_category(category_id)
        category.is_active = False
        await self.repository.update_category(category)

        # Audit administrative log
        log = AdminActionLog(
            admin_id=admin.id,
            action="Category Archived",
            target_type="category",
            target_id=category_id,
            note=json.dumps({"is_active": False})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()

    async def restore_category(self, admin: User, category_id: int) -> None:
        """Restores a previously archived waste category (Admin only)."""
        category = await self.get_category(category_id)
        category.is_active = True
        await self.repository.update_category(category)

        # Audit administrative log
        log = AdminActionLog(
            admin_id=admin.id,
            action="Category Restored",
            target_type="category",
            target_id=category_id,
            note=json.dumps({"is_active": True})
        )
        await self.admin_repository.create_action_log(log)
        await self.db.commit()
