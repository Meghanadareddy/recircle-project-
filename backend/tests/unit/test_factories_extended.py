from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import AppException
from app.models.factory import Factory
from app.models.factory_review import FactoryReview
from app.models.pickup_request import PickupRequest
from app.models.waste_category import WasteCategory
from app.schemas.factory import FactoryReviewSubmit
from app.services.factory_service import FactoryService


# ==========================================
# 1. Extended Factory Management Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.factory_service.FactoryRepository")
async def test_update_operational_status_success(mock_factory_repo_class, mock_db_session):
    mock_factory_repo = mock_factory_repo_class.return_value
    factory = Factory(id=5, user_id=10, is_active=True)
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=factory)
    mock_factory_repo.update_factory = AsyncMock(return_value=factory)

    service = FactoryService(mock_db_session)
    updated = await service.update_operational_status(factory_id=5, user_id=10, is_active=False)

    assert updated.is_active is False
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.factory_service.FactoryRepository")
async def test_update_accepted_categories_success(mock_factory_repo_class, mock_db_session):
    mock_factory_repo = mock_factory_repo_class.return_value
    factory = Factory(id=5, user_id=10, accepted_categories=[])
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=factory)
    mock_factory_repo.update_factory = AsyncMock(return_value=factory)

    cat = WasteCategory(id=1, name="Paper", is_active=True)
    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalars.return_value.all.return_value = [cat]
    mock_db_session.execute.return_value = mock_scalar

    service = FactoryService(mock_db_session)
    updated = await service.update_accepted_categories(factory_id=5, user_id=10, category_ids=[1])

    assert len(updated.accepted_categories) == 1
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.factory_service.FactoryRepository")
async def test_submit_review_success(mock_factory_repo_class, mock_db_session):
    pickup = PickupRequest(id=1, factory_id=5, status="completed")
    pickup.listing = MagicMock()
    pickup.listing.user_id = 15
    mock_db_session.get = AsyncMock(return_value=pickup)

    mock_res_listing = MagicMock()
    mock_res_listing.scalar_one.return_value = pickup

    mock_res_dup = MagicMock()
    mock_res_dup.scalar_one_or_none.return_value = None

    mock_db_session.execute = AsyncMock(side_effect=[mock_res_listing, mock_res_dup])

    service = FactoryService(mock_db_session)
    payload = FactoryReviewSubmit(pickup_request_id=1, rating=5, comment="Excellent recycling!")
    
    review = await service.submit_review(factory_id=5, user_id=15, payload=payload)

    assert review.rating == 5
    assert review.comment == "Excellent recycling!"
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.factory_service.FactoryRepository")
async def test_submit_review_duplicate_raises(mock_factory_repo_class, mock_db_session):
    pickup = PickupRequest(id=1, factory_id=5, status="completed")
    pickup.listing = MagicMock()
    pickup.listing.user_id = 15
    mock_db_session.get = AsyncMock(return_value=pickup)

    mock_res_listing = MagicMock()
    mock_res_listing.scalar_one.return_value = pickup

    mock_res_dup = MagicMock()
    mock_res_dup.scalar_one_or_none.return_value = FactoryReview(id=100)

    mock_db_session.execute = AsyncMock(side_effect=[mock_res_listing, mock_res_dup])

    service = FactoryService(mock_db_session)
    payload = FactoryReviewSubmit(pickup_request_id=1, rating=4)

    with pytest.raises(AppException) as exc:
        await service.submit_review(factory_id=5, user_id=15, payload=payload)
    
    assert exc.value.code == "DUPLICATE_REVIEW"
