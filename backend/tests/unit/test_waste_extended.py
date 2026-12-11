from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import AppException
from app.models.factory import Factory
from app.models.user import User
from app.models.waste_listing import WasteListing
from app.schemas.waste import ImageReorderRequest, ListingStatusUpdate
from app.services.waste_service import WasteService


# ==========================================
# 1. Extended Waste Listing Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
@patch("app.services.waste_service.AdminRepository")
async def test_reorder_images_success(mock_admin_repo_class, mock_waste_repo_class, mock_db_session):
    mock_waste_repo = mock_waste_repo_class.return_value
    listing = WasteListing(
        id=1, 
        user_id=10, 
        status="draft", 
        images=["img1.jpg", "img2.jpg"]
    )
    mock_waste_repo.get_listing_by_id = AsyncMock(return_value=listing)
    mock_waste_repo.update_listing = AsyncMock(return_value=listing)

    service = WasteService(mock_db_session)
    payload = ImageReorderRequest(images=["img2.jpg", "img1.jpg"])
    
    updated = await service.reorder_images(listing_id=1, user_id=10, payload=payload)
    
    assert updated.images == ["img2.jpg", "img1.jpg"]
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
async def test_reorder_images_mismatch_raises(mock_waste_repo_class, mock_db_session):
    mock_waste_repo = mock_waste_repo_class.return_value
    listing = WasteListing(
        id=1, 
        user_id=10, 
        status="draft", 
        images=["img1.jpg", "img2.jpg"]
    )
    mock_waste_repo.get_listing_by_id = AsyncMock(return_value=listing)

    service = WasteService(mock_db_session)
    payload = ImageReorderRequest(images=["img3.jpg", "img1.jpg"])  # img3 is not in listing.images
    
    with pytest.raises(AppException) as exc:
        await service.reorder_images(listing_id=1, user_id=10, payload=payload)
    assert exc.value.code == "INVALID_IMAGES_LIST"

@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
@patch("app.services.waste_service.AdminRepository")
async def test_update_status_success(mock_admin_repo_class, mock_waste_repo_class, mock_db_session):
    mock_waste_repo = mock_waste_repo_class.return_value
    listing = WasteListing(id=1, user_id=10, status="draft")
    mock_waste_repo.get_listing_by_id = AsyncMock(return_value=listing)
    mock_waste_repo.update_listing = AsyncMock(return_value=listing)

    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()

    service = WasteService(mock_db_session)
    payload = ListingStatusUpdate(status="active")
    
    updated = await service.update_status(listing_id=1, user_id=10, payload=payload)
    
    assert updated.status == "active"
    mock_admin_repo.create_action_log.assert_called_once()
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
async def test_get_nearby_listings_success(mock_waste_repo_class, mock_db_session):
    mock_waste_repo = mock_waste_repo_class.return_value
    mock_waste_repo.search_listings = AsyncMock(return_value=([], 0))

    factory = Factory(id=2, user_id=15, name="SuperFactory", latitude=Decimal("12.9716"), longitude=Decimal("77.5946"))
    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalar_one_or_none.return_value = factory
    mock_db_session.execute.return_value = mock_scalar

    factory_user = User(id=15, role="factory")
    service = WasteService(mock_db_session)
    
    listings, total = await service.get_nearby_listings(factory_user, radius_km=30.0)
    
    assert listings == []
    assert total == 0
    mock_waste_repo.search_listings.assert_called_once_with(
        status="active",
        user_lat=12.9716,
        user_lng=77.5946,
        radius_km=30.0,
        limit=10,
        offset=0
    )
