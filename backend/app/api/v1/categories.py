from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_db, require_admin
from app.core.responses import success_response
from app.models.user import User
from app.schemas.waste import (
    CategoryCreateSchema,
    CategoryStatusUpdateSchema,
    CategoryUpdateSchema,
    WasteCategoryResponseData,
)
from app.services.category_service import CategoryService

router = APIRouter(prefix="/categories", tags=["Waste Categories Master Data Management"])

# ==========================================
# 1. Public APIs
# ==========================================
@router.get(
    "/",
    status_code=status.HTTP_200_OK,
    summary="Retrieve all active waste categories"
)
async def list_categories(db: AsyncSession = Depends(get_db)):
    service = CategoryService(db)
    categories = await service.list_active_categories()
    data = [WasteCategoryResponseData.model_validate(cat).model_dump() for cat in categories]
    return success_response(
        data=data,
        message="Active waste categories retrieved."
    )

@router.get(
    "/popular",
    status_code=status.HTTP_200_OK,
    summary="Retrieve the most frequently used categories"
)
async def get_popular(db: AsyncSession = Depends(get_db)):
    service = CategoryService(db)
    categories = await service.get_popular_categories()
    data = [WasteCategoryResponseData.model_validate(cat).model_dump() for cat in categories]
    return success_response(
        data=data,
        message="Popular waste categories retrieved."
    )

@router.get(
    "/search",
    status_code=status.HTTP_200_OK,
    summary="Search categories by keyword or slug"
)
async def search_categories(
    keyword: str | None = Query(None, description="Search term matching name or description"),
    slug: str | None = Query(None, description="Exact slug matching category key"),
    is_active: bool | None = Query(None, description="Active status filter"),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    service = CategoryService(db)
    categories = await service.search_categories(keyword, slug, is_active, page, limit)
    data = [WasteCategoryResponseData.model_validate(cat).model_dump() for cat in categories]
    return success_response(
        data=data,
        message="Waste categories search query completed."
    )

@router.get(
    "/{category_id}",
    status_code=status.HTTP_200_OK,
    summary="Retrieve detailed information about a category"
)
async def get_category(category_id: int, db: AsyncSession = Depends(get_db)):
    service = CategoryService(db)
    category = await service.get_category(category_id)
    data = WasteCategoryResponseData.model_validate(category)
    return success_response(
        data=data.model_dump(),
        message="Waste category details retrieved."
    )

# ==========================================
# 2. Administrative APIs
# ==========================================
@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
    summary="Create a new waste category"
)
async def create_category(
    payload: CategoryCreateSchema,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = CategoryService(db)
    category = await service.create_category(current_admin, payload)
    data = WasteCategoryResponseData.model_validate(category)
    return success_response(
        data=data.model_dump(),
        message="Waste category created successfully.",
        status_code=status.HTTP_201_CREATED
    )

@router.put(
    "/{category_id}",
    status_code=status.HTTP_200_OK,
    summary="Update category information"
)
async def update_category(
    category_id: int,
    payload: CategoryUpdateSchema,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = CategoryService(db)
    category = await service.update_category(current_admin, category_id, payload)
    data = WasteCategoryResponseData.model_validate(category)
    return success_response(
        data=data.model_dump(),
        message="Waste category updated successfully."
    )

@router.patch(
    "/{category_id}/status",
    status_code=status.HTTP_200_OK,
    summary="Activate or deactivate a category"
)
async def update_category_status(
    category_id: int,
    payload: CategoryStatusUpdateSchema,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = CategoryService(db)
    category = await service.update_category_status(current_admin, category_id, payload.is_active)
    data = WasteCategoryResponseData.model_validate(category)
    return success_response(
        data=data.model_dump(),
        message="Waste category status updated."
    )

@router.delete(
    "/{category_id}",
    status_code=status.HTTP_200_OK,
    summary="Soft archive a category"
)
async def archive_category(
    category_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = CategoryService(db)
    await service.archive_category(current_admin, category_id)
    return success_response(message="Waste category archived successfully.")

@router.post(
    "/{category_id}/restore",
    status_code=status.HTTP_200_OK,
    summary="Restore an archived category"
)
async def restore_category(
    category_id: int,
    current_admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    service = CategoryService(db)
    await service.restore_category(current_admin, category_id)
    return success_response(message="Waste category restored successfully.")
