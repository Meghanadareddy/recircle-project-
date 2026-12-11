from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.models.factory import Factory
from app.models.pickup_request import PickupRequest
from app.models.reward_transaction import RewardTransaction
from app.models.user import User
from app.services.reward_service import RewardService
from app.services.wallet_service import WalletService


# ==========================================
# 1. Extended Rewards & Reversals Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.reward_service.PickupRepository")
@patch("app.services.reward_service.FactoryRepository")
@patch("app.services.reward_service.RewardRepository")
@patch("app.services.reward_service.AdminRepository")
async def test_approve_rewards_success(mock_admin_repo_class, mock_reward_repo_class, mock_factory_repo_class, mock_pickup_repo_class, mock_db_session):
    mock_pickup_repo = mock_pickup_repo_class.return_value
    req = PickupRequest(id=1, factory_id=5, status="completed", actual_weight_kg=Decimal("100.00"), offered_price=Decimal("150.00"))
    req.listing = MagicMock()
    req.listing.user_id = 20
    req.listing.category.reward_rate = Decimal("2.00")
    mock_pickup_repo.get_request_by_id = AsyncMock(return_value=req)

    mock_factory_repo = mock_factory_repo_class.return_value
    mock_factory_repo.get_factory_by_id = AsyncMock(return_value=Factory(id=5, user_id=10))

    mock_reward_repo = mock_reward_repo_class.return_value
    mock_reward_repo.check_duplicate_credit = AsyncMock(return_value=False)
    mock_reward_repo.create_transaction = AsyncMock(side_effect=lambda tx: tx)
    
    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()

    # User details mock lock query
    lister = User(id=20, reward_points=50, wallet_balance=Decimal("0.00"))
    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalar_one_or_none.return_value = lister
    mock_db_session.execute.return_value = mock_scalar

    service = RewardService(mock_db_session)
    factory_user = User(id=10, role="factory")
    
    tx = await service.approve_rewards(pickup_request_id=1, factory_user=factory_user)
    
    assert tx.points == 200 # 100 kg * 2.00 rate
    assert lister.reward_points == 250
    assert lister.wallet_balance == Decimal("150.00")
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.reward_service.RewardRepository")
@patch("app.services.reward_service.AdminRepository")
async def test_reverse_transaction_success(mock_admin_repo_class, mock_reward_repo_class, mock_db_session):
    mock_reward_repo = mock_reward_repo_class.return_value
    tx = RewardTransaction(id=10, user_id=20, points=100, amount=Decimal("15.00"), type="credit")
    mock_reward_repo.get_transaction_by_id = AsyncMock(return_value=tx)
    mock_reward_repo.create_transaction = AsyncMock(side_effect=lambda t: t)

    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()

    user = User(id=20, reward_points=300, wallet_balance=Decimal("50.00"))
    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalar_one_or_none.return_value = user
    mock_db_session.execute.return_value = mock_scalar

    service = RewardService(mock_db_session)
    admin = User(id=3, role="admin")
    
    reversal = await service.reverse_transaction(transaction_id=10, admin_user=admin)
    
    assert reversal.points == -100
    assert reversal.amount == Decimal("-15.00")
    assert user.reward_points == 200
    assert user.wallet_balance == Decimal("35.00")
    mock_db_session.commit.assert_called_once()

@pytest.mark.asyncio
@patch("app.services.wallet_service.RewardRepository")
@patch("app.services.wallet_service.AdminRepository")
async def test_manual_adjustment_success(mock_admin_repo_class, mock_reward_repo_class, mock_db_session):
    mock_admin_repo = mock_admin_repo_class.return_value
    mock_admin_repo.create_action_log = AsyncMock()

    mock_reward_repo = mock_reward_repo_class.return_value
    mock_reward_repo.create_transaction = AsyncMock(side_effect=lambda tx: tx)

    user = User(id=20, reward_points=300, wallet_balance=Decimal("50.00"))
    mock_db_session.execute = AsyncMock()
    mock_scalar = MagicMock()
    mock_scalar.scalar_one_or_none.return_value = user
    mock_db_session.execute.return_value = mock_scalar

    service = WalletService(mock_db_session)
    admin = User(id=3, role="admin")
    
    tx = await service.apply_adjustment(
        admin_user=admin,
        user_id=20,
        points=150,
        amount=Decimal("25.00"),
        description="Event promo credit"
    )
    
    assert tx.points == 150
    assert tx.amount == Decimal("25.00")
    assert user.reward_points == 450
    assert user.wallet_balance == Decimal("75.00")
    mock_admin_repo.create_action_log.assert_called_once()
    mock_db_session.commit.assert_called_once()
