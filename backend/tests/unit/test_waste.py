from datetime import date
from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi import UploadFile

from app.core.exceptions import AppException, PermissionDeniedException
from app.models.waste_category import WasteCategory
from app.models.waste_listing import WasteListing
from app.schemas.waste import WasteListingCreate, WasteListingUpdate
from app.services.waste_service import WasteService


# ==========================================
# 1. Waste Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
@patch("app.services.waste_service.CategoryRepository")
@patch("app.services.waste_service.maps_service.geocode_address", new_callable=AsyncMock)
async def test_create_listing_success(mock_geocode, mock_cat_repo_class, mock_waste_repo_class, mock_db_session):
    mock_waste_repo = mock_waste_repo_class.return_value
    mock_cat_repo = mock_cat_repo_class.return_value

    # Mock category exists
    category = WasteCategory(id=1, name="Plastic", slug="plastic", icon_url="icon", is_active=True)
    mock_cat_repo.get_category_by_id = AsyncMock(return_value=category)

    # Mock maps geocoding success
    mock_geocode.return_value = {"latitude": 12.9, "longitude": 77.5}

    # Mock save returning listing
    listing = WasteListing(
        id=5,
        user_id=1,
        category_id=1,
        title="Paper waste bundle",
        description="Stack of cardboard boxes",
        quantity_kg=Decimal("12.50"),
        pickup_address="123 Street",
        pickup_latitude=Decimal("12.90"),
        pickup_longitude=Decimal("77.50"),
        pickup_city="Bangalore",
        status="draft",
        images=[]
    )
    mock_waste_repo.create_listing = AsyncMock(return_value=listing)

    service = WasteService(mock_db_session)
    payload = WasteListingCreate(
        category_id=1,
        title="Paper waste bundle",
        description="Stack of cardboard boxes",
        quantity_kg=Decimal("12.50"),
        quantity_unit="kg",
        pickup_address="123 Street",
        pickup_city="Bangalore",
        preferred_pickup_date=date.today(),
        preferred_time_slot="09:00-12:00"
    )

    result = await service.create_listing(user_id=1, payload=payload)
    assert result.id == 5
    assert result.status == "draft"
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
async def test_update_listing_unauthorized(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    # Listing owned by user 10
    listing = WasteListing(id=2, user_id=10, status="draft")
    mock_repo.get_listing_by_id = AsyncMock(return_value=listing)

    service = WasteService(mock_db_session)
    payload = WasteListingUpdate(title="Modified title")

    # Caller is user 99 (not owner)
    with pytest.raises(PermissionDeniedException):
        await service.update_listing(listing_id=2, user_id=99, payload=payload)

@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
async def test_update_listing_invalid_status(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    # Listing is already completed
    listing = WasteListing(id=2, user_id=10, status="completed")
    mock_repo.get_listing_by_id = AsyncMock(return_value=listing)

    service = WasteService(mock_db_session)
    payload = WasteListingUpdate(title="Modified title")

    # Trying to edit completed listing should fail
    with pytest.raises(AppException) as exc:
        await service.update_listing(listing_id=2, user_id=10, payload=payload)
    assert exc.value.code == "INVALID_STATE"

@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
async def test_cancel_listing_success(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    listing = WasteListing(id=4, user_id=10, status="active")
    mock_repo.get_listing_by_id = AsyncMock(return_value=listing)
    mock_repo.update_listing = AsyncMock(return_value=listing)

    service = WasteService(mock_db_session)
    cancelled_listing = await service.cancel_listing(listing_id=4, user_id=10)
    
    assert cancelled_listing.status == "cancelled"
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.waste_service.WasteRepository")
@patch("app.services.waste_service.cloudinary_service.upload_image", new_callable=AsyncMock)
@patch("app.services.waste_service.cloudinary_service.delete_image", new_callable=AsyncMock)
async def test_upload_images_atomic_rollback(mock_delete, mock_upload, mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    listing = WasteListing(id=7, user_id=10, status="draft", images=[])
    mock_repo.get_listing_by_id = AsyncMock(return_value=listing)

    class CustomCloudinaryError(RuntimeError):
        pass

    # Mock first upload success, second failure
    mock_upload.side_effect = ["http://cloudinary.com/img1.png", CustomCloudinaryError("Cloudinary connection reset")]

    service = WasteService(mock_db_session)
    files = [MagicMock(spec=UploadFile), MagicMock(spec=UploadFile)]

    with pytest.raises(CustomCloudinaryError):
        await service.upload_images(listing_id=7, user_id=10, files=files)

    # Verify that the first successfully uploaded image was rolled back/deleted from Cloudinary
    mock_delete.assert_called_once_with("http://cloudinary.com/img1.png")
    mock_db_session.commit.assert_not_called()
