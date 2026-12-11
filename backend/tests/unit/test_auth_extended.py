from unittest.mock import ANY, AsyncMock, patch

import pytest

from app.core.exceptions import AppException
from app.models.email_otp import EmailOTP
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    ResendOTPRequest,
    VerifyResetOTPRequest,
)
from app.services.auth_service import AuthService


# ==========================================
# 1. Extended AuthService Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
@patch("app.services.auth_service.email_service.send_otp_email", new_callable=AsyncMock)
async def test_resend_verification_otp_success(mock_send_email, mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    user = User(id=10, email="verify@example.com", is_verified=False)
    mock_repo.get_user_by_email = AsyncMock(return_value=user)
    mock_repo.create_otp = AsyncMock()

    service = AuthService(mock_db_session)
    payload = ResendOTPRequest(email="verify@example.com", purpose="register")
    
    await service.resend_verification_otp(payload)

    mock_repo.create_otp.assert_called_once()
    mock_db_session.commit.assert_called_once()
    mock_send_email.assert_called_once_with("verify@example.com", ANY)

@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_resend_verification_already_verified_raises(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    user = User(id=10, email="verified@example.com", is_verified=True)
    mock_repo.get_user_by_email = AsyncMock(return_value=user)

    service = AuthService(mock_db_session)
    payload = ResendOTPRequest(email="verified@example.com", purpose="register")

    with pytest.raises(AppException) as exc:
        await service.resend_verification_otp(payload)
    assert exc.value.code == "EMAIL_ALREADY_VERIFIED"

@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_verify_reset_otp_success(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    from app.core.otp import hash_otp
    hashed = hash_otp("123456")
    otp = EmailOTP(id=1, email="reset@example.com", otp_code=hashed, purpose="reset_password")
    mock_repo.get_active_otp = AsyncMock(return_value=otp)

    service = AuthService(mock_db_session)
    payload = VerifyResetOTPRequest(email="reset@example.com", otp_code="123456")
    
    # Should complete without raising exceptions
    await service.verify_reset_otp(payload)

@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
@patch("app.services.auth_service.verify_password", return_value=True)
@patch("app.core.session.redis_client.delete", new_callable=AsyncMock)
@patch("app.core.session.redis_client.keys", new_callable=AsyncMock)
async def test_change_password_success(mock_keys, mock_delete, mock_verify_pwd, mock_repo_class, mock_db_session):
    user = User(id=10, password_hash="hashed_old_password")
    mock_keys.return_value = ["session:10:uuid1", "session:10:uuid2"]

    service = AuthService(mock_db_session)
    payload = ChangePasswordRequest(old_password="OldPassword123!", new_password="NewPassword123!")
    
    await service.change_password(user, payload)

    assert user.password_hash != "hashed_old_password"
    mock_delete.assert_called_once_with("session:10:uuid1", "session:10:uuid2")
    mock_db_session.commit.assert_called_once()
