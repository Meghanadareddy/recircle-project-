from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import PermissionDeniedException
from app.models.factory_review import FactoryReview
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.models.waste_listing import WasteListing
from app.services.admin_service import AdminService
from app.services.analytics_service import AnalyticsService


# ==========================================
# 1. Admin Service Governance Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.admin_service.AdminRepository")
async def test_suspend_user_success(mock_admin_repo_class, mock_db_session):
    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.update_user_activity = AsyncMock(return_value=True)
    mock_admin_repo.create_action_log = AsyncMock(return_value=MagicMock())

    admin = User(id=1, role="admin")
    service = AdminService(mock_db_session)
    
    await service.suspend_user(admin, user_id=12, note="Violated policy terms.")
    
    mock_admin_repo.update_user_activity.assert_called_once_with(12, is_active=False)
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.admin_service.AdminRepository")
async def test_suspend_user_unauthorized_raises(mock_admin_repo_class, mock_db_session):
    # User is not admin
    regular_user = User(id=2, role="user")
    service = AdminService(mock_db_session)
    
    with pytest.raises(PermissionDeniedException):
        await service.suspend_user(regular_user, user_id=12, note="Violated policy terms.")

@pytest.mark.asyncio
@patch("app.services.admin_service.AdminRepository")
async def test_verify_factory_success(mock_admin_repo_class, mock_db_session):
    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.update_factory_verification = AsyncMock(return_value=True)
    mock_admin_repo.create_action_log = AsyncMock(return_value=MagicMock())

    admin = User(id=1, role="admin")
    service = AdminService(mock_db_session)
    
    await service.verify_factory(admin, factory_id=3, note="Valid business licenses checked.")
    
    mock_admin_repo.update_factory_verification.assert_called_once_with(3, is_verified=True)
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.admin_service.AdminRepository")
@patch("app.services.admin_service.PickupRepository")
async def test_submit_factory_review_success(mock_pickup_repo_class, mock_admin_repo_class, mock_db_session):
    mock_admin_repo = mock_admin_repo_class.return_value
    mock_pickup_repo = mock_pickup_repo_class.return_value

    pickup = PickupRequest(id=10, factory_id=4, status="completed")
    pickup.listing = WasteListing(user_id=15)
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=pickup)

    review = FactoryReview(id=1, rating=5, comment="Excellent work!")
    mock_admin_repo.create_factory_review = AsyncMock(return_value=review)

    service = AdminService(mock_db_session)
    res = await service.submit_factory_review(
        user_id=15, 
        pickup_id=10, 
        rating=5, 
        comment="Excellent work!"
    )
    assert res.id == 1
    mock_db_session.commit.assert_called_once()

# ==========================================
# 2. Analytics Service Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.analytics_service.AnalyticsRepository")
async def test_get_kpis_success(mock_analytics_repo_class, mock_db_session):
    mock_analytics_repo = mock_analytics_repo_class.return_value
    kpis = {"users": {"total": 10}, "factories": {"total": 2}}
    mock_analytics_repo.get_kpis = AsyncMock(return_value=kpis)

    admin = User(id=1, role="admin")
    service = AnalyticsService(mock_db_session)
    res = await service.get_kpi_dashboard(admin)
    
    assert res["users"]["total"] == 10
