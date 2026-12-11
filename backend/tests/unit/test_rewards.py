from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import AppException
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.models.waste_category import WasteCategory
from app.models.waste_listing import WasteListing
from app.schemas.reward import RedemptionRequest
from app.services.reward_service import RewardService
from app.services.wallet_service import WalletService


# ==========================================
# 1. Reward Service Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.reward_service.RewardRepository")
@patch("app.services.reward_service.PickupRepository")
@patch("app.services.reward_service.UserRepository")
@patch("app.services.reward_service.event_bus.publish", new_callable=AsyncMock)
async def test_calculate_rewards_success(mock_event_bus, mock_user_repo_class, mock_pickup_repo_class, mock_reward_repo_class, mock_db_session):
    mock_reward_repo = mock_reward_repo_class.return_value
    mock_pickup_repo = mock_pickup_repo_class.return_value

    mock_reward_repo.check_duplicate_credit = AsyncMock(return_value=False)

    category = WasteCategory(id=1, name="Metal", reward_rate=Decimal("15.00"))
    listing = WasteListing(id=1, user_id=12, category=category)
    pickup = PickupRequest(id=2, status="completed", actual_weight_kg=Decimal("10.00"), offered_price=Decimal("100.00"), listing=listing)
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=pickup)

    lister = User(id=12, reward_points=10, wallet_balance=Decimal("0.00"))
    mock_db_session.execute = AsyncMock(return_value=MagicMock(scalar_one_or_none=lambda: lister))

    mock_reward_repo.create_transaction = AsyncMock(return_value=MagicMock())

    service = RewardService(mock_db_session)
    await service.calculate_and_credit_rewards(pickup_request_id=2)

    # 10kg * 15 rate = 150 points. 10 + 150 = 160 points. Payout = 100
    assert lister.reward_points == 160
    assert lister.wallet_balance == Decimal("100.00")
    
    mock_db_session.commit.assert_called_once()
    mock_event_bus.assert_any_call("RewardCalculated", request_id=2, points=150)
    mock_event_bus.assert_any_call("WalletCredited", user_id=12, amount=Decimal("100.00"))

@pytest.mark.asyncio
@patch("app.services.reward_service.RewardRepository")
async def test_calculate_rewards_duplicate_credit(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    # Already credited
    mock_repo.check_duplicate_credit = AsyncMock(return_value=True)

    service = RewardService(mock_db_session)
    with pytest.raises(AppException) as exc:
        await service.calculate_and_credit_rewards(pickup_request_id=5)
    assert exc.value.code == "DUPLICATE_REWARD_CREDIT"

# ==========================================
# 2. Wallet/Redemption Service Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.wallet_service.RewardRepository")
@patch("app.services.wallet_service.event_bus.publish", new_callable=AsyncMock)
async def test_redeem_points_success(mock_event_bus, mock_reward_repo_class, mock_db_session):
    mock_reward_repo = mock_reward_repo_class.return_value
    
    # Mock row lock select on User
    user = User(id=10, reward_points=500, wallet_balance=Decimal("50.00"))
    mock_db_session.execute = AsyncMock(return_value=MagicMock(scalar_one_or_none=lambda: user))

    mock_reward_repo.create_transaction = AsyncMock(return_value=MagicMock())

    service = WalletService(mock_db_session)
    payload = RedemptionRequest(points=200) # Conversion: 10 points = 1 INR
    
    # 200 points = 20 INR
    await service.redeem_points(user_id=10, payload=payload)

    assert user.reward_points == 300
    assert user.wallet_balance == Decimal("70.00")
    
    mock_db_session.commit.assert_called_once()
    mock_event_bus.assert_called_once_with("RewardRedeemed", user_id=10, points=200, amount=Decimal("20.00"))

@pytest.mark.asyncio
async def test_redeem_points_insufficient_balance(mock_db_session):
    user = User(id=10, reward_points=50, wallet_balance=Decimal("0.00"))
    mock_db_session.execute = AsyncMock(return_value=MagicMock(scalar_one_or_none=lambda: user))

    service = WalletService(mock_db_session)
    payload = RedemptionRequest(points=100) # User has only 50

    with pytest.raises(AppException) as exc:
        await service.redeem_points(user_id=10, payload=payload)
    assert exc.value.code == "INSUFFICIENT_POINTS"
