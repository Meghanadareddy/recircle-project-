from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import AppException
from app.models.user import User
from app.models.waste_category import WasteCategory
from app.schemas.waste import (
    CategoryCreateSchema,
)
from app.services.category_service import CategoryService


# ==========================================
# 1. Category Service Master Data Management Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.category_service.CategoryRepository")
@patch("app.services.category_service.AdminRepository")
async def test_create_category_success(mock_admin_repo_class, mock_category_repo_class, mock_db_session):
    mock_category_repo = mock_category_repo_class.return_value
    mock_category_repo.get_category_by_name = AsyncMock(return_value=None)
    mock_category_repo.get_category_by_slug = AsyncMock(return_value=None)
    mock_category_repo.create_category = AsyncMock()

    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()

    admin = User(id=1, role="admin")
    service = CategoryService(mock_db_session)
    payload = CategoryCreateSchema(
        name="Cardboard",
        slug="cardboard",
        icon_url="http://cloudinary.com/box.png",
        description="Clean shipping boxes",
        reward_rate=Decimal("12.50"),
        display_order=5,
        is_visible=True
    )
    
    category = await service.create_category(admin, payload)
    
    assert category.name == "Cardboard"
    assert category.slug == "cardboard"
    mock_category_repo.create_category.assert_called_once()
    mock_admin_repo.create_action_log.assert_called_once()
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.category_service.CategoryRepository")
async def test_create_category_duplicate_name_raises(mock_category_repo_class, mock_db_session):
    mock_category_repo = mock_category_repo_class.return_value
    existing_cat = WasteCategory(id=3, name="Cardboard", slug="cardboard")
    mock_category_repo.get_category_by_name = AsyncMock(return_value=existing_cat)

    admin = User(id=1, role="admin")
    service = CategoryService(mock_db_session)
    payload = CategoryCreateSchema(
        name="Cardboard",
        slug="cardboard",
        icon_url="http://cloudinary.com/box.png",
        description="Clean shipping boxes",
        reward_rate=Decimal("12.50"),
        display_order=5,
        is_visible=True
    )
    
    with pytest.raises(AppException) as exc:
        await service.create_category(admin, payload)
    assert exc.value.code == "DUPLICATE_CATEGORY"

@pytest.mark.asyncio
@patch("app.services.category_service.CategoryRepository")
@patch("app.services.category_service.AdminRepository")
async def test_archive_category_referenced_by_listings_raises(mock_admin_repo_class, mock_category_repo_class, mock_db_session):
    # Setup database execute response count = 1 (listing exists)
    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalar.return_value = 1
    mock_db_session.execute.return_value = mock_scalar

    admin = User(id=1, role="admin")
    service = CategoryService(mock_db_session)
    
    with pytest.raises(AppException) as exc:
        await service.archive_category(admin, category_id=5)
    assert exc.value.code == "CATEGORY_IN_USE"
