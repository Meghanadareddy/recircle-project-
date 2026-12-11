from datetime import datetime, timedelta
from unittest.mock import ANY, AsyncMock, MagicMock, patch

import pytest

from app.core.exceptions import (
    CredentialsException,
    OTPExpiredException,
    OTPInvalidException,
    TokenExpiredException,
    UserExistsException,
)
from app.core.otp import generate_secure_otp, hash_otp, verify_otp
from app.core.security import (
    create_access_token,
    hash_password,
    verify_access_token,
    verify_password,
)
from app.models.email_otp import EmailOTP
from app.models.factory import Factory
from app.models.user import User
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    ResendOTPRequest,
    ResetPasswordRequest,
    VerifyOTPRequest,
)
from app.repositories.auth_repository import AuthRepository
from app.services.auth_service import AuthService


# ==========================================
# 1. Security & Hashing Tests
# ==========================================
def test_password_hashing_and_verification():
    password = "SecureP@ssword1"
    hashed = hash_password(password)
    
    assert hashed != password
    assert hashed.startswith("$argon2id$")
    assert verify_password(password, hashed) is True
    assert verify_password("WrongPassword", hashed) is False

def test_jwt_access_token_lifecycle():
    user_id = 42
    token = create_access_token(user_id)
    
    decoded_sub = verify_access_token(token)
    assert decoded_sub == str(user_id)

def test_jwt_token_expiration():
    user_id = 99
    # Create expired token
    token = create_access_token(user_id, expires_delta=timedelta(seconds=-1))
    
    with pytest.raises(TokenExpiredException):
        verify_access_token(token)

def test_invalid_jwt_token():
    with pytest.raises(CredentialsException):
        verify_access_token("invalid_token_header_and_signature")

# ==========================================
# 2. OTP Utilities Tests
# ==========================================
def test_otp_generation_and_verification():
    otp = generate_secure_otp()
    assert len(otp) == 6
    assert otp.isdigit()
    
    hashed = hash_otp(otp)
    assert verify_otp(otp, hashed) is True
    assert verify_otp("111111", hashed) is False

# ==========================================
# 3. AuthService Unit Tests
# ==========================================
@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
@patch("app.services.auth_service.email_service.send_otp_email", new_callable=AsyncMock)
async def test_register_service_success(mock_send_email, mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_email = AsyncMock(return_value=None)
    mock_repo.get_user_by_phone = AsyncMock(return_value=None)
    mock_repo.create_user = AsyncMock()
    mock_repo.create_otp = AsyncMock()

    service = AuthService(mock_db_session)
    payload = RegisterRequest(
        name="Alice",
        email="alice@example.com",
        phone="+1234567890",
        password="SecureP@ssword123!"
    )
    
    user = await service.register(payload)
    
    assert user.name == "Alice"
    assert user.email == "alice@example.com"
    assert user.is_verified is False
    
    # Assert DB changes committed
    mock_db_session.commit.assert_called_once()
    # Assert verification mail dispatched
    mock_send_email.assert_called_once_with("alice@example.com", ANY)

@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_register_duplicate_email(mock_repo_class, mock_db_session):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_email = AsyncMock(return_value=User(id=1, email="duplicate@example.com"))

    service = AuthService(mock_db_session)
    payload = RegisterRequest(
        name="Alice",
        email="duplicate@example.com",
        phone="+1234567890",
        password="SecureP@ssword123!"
    )
    
    with pytest.raises(UserExistsException):
        await service.register(payload)


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
@patch("app.services.auth_service.email_service.send_otp_email", new_callable=AsyncMock)
async def test_factory_registration_creates_factory_record(
    mock_send_email, mock_repo_class, mock_db_session
):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_email = AsyncMock(return_value=None)
    mock_repo.get_user_by_phone = AsyncMock(return_value=None)

    async def create_user(user):
        user.id = 31

    mock_repo.create_user = AsyncMock(side_effect=create_user)
    mock_repo.create_otp = AsyncMock()
    service = AuthService(mock_db_session)
    payload = RegisterRequest(
        name="Factory Owner",
        email="factory@example.com",
        phone="+1234567890",
        password="SecureP@ssword123!",
        role="factory",
        factory_name="Green Recovery",
    )

    await service.register(payload)

    created_factory = mock_db_session.add.call_args.args[0]
    assert isinstance(created_factory, Factory)
    assert created_factory.user_id == 31
    assert created_factory.name == "Green Recovery"
    mock_db_session.commit.assert_awaited_once()
    mock_send_email.assert_awaited_once()


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_login_success(mock_repo_class, mock_db_session):
    hashed_password = hash_password("ValidPassword123!")
    user = User(
        id=12,
        name="Bob",
        email="bob@example.com",
        phone="+1987654321",
        password_hash=hashed_password,
        role="user",
        is_verified=True,
        is_active=True
    )
    
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_email = AsyncMock(return_value=user)

    service = AuthService(mock_db_session)
    payload = LoginRequest(email="bob@example.com", password="ValidPassword123!")
    
    access_token, refresh_token, logged_user = await service.login(payload)
    
    assert logged_user.email == "bob@example.com"
    assert access_token is not None
    assert refresh_token is not None


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_verify_email_rejects_incorrect_otp(mock_repo_class, mock_db_session):
    user = User(
        id=20,
        name="Alice",
        email="alice@example.com",
        phone="+1234567890",
        password_hash="hashed",
        role="user",
        is_verified=False,
        is_active=True,
    )
    otp = EmailOTP(
        id=1,
        user_id=user.id,
        email=user.email,
        otp_code="stored-hash",
        purpose="register",
        expires_at=datetime.utcnow() + timedelta(minutes=10),
        is_used=False,
    )
    mock_repo = mock_repo_class.return_value
    mock_repo.get_active_otp = AsyncMock(return_value=otp)
    mock_repo.get_user_by_email = AsyncMock(return_value=user)

    service = AuthService(mock_db_session)
    with patch("app.services.auth_service.verify_otp", return_value=False):
        with pytest.raises(OTPInvalidException):
            await service.verify_email(VerifyOTPRequest(email=user.email, otp="123456"))

    assert user.is_verified is False
    assert otp.is_used is False
    mock_db_session.commit.assert_not_awaited()


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_verify_email_accepts_matching_registration_otp(mock_repo_class, mock_db_session):
    user = User(
        id=21,
        name="Alice",
        email="alice@example.com",
        phone="+1234567890",
        password_hash="hashed",
        role="user",
        is_verified=False,
        is_active=True,
    )
    otp = EmailOTP(
        id=2,
        user_id=user.id,
        email=user.email,
        otp_code="stored-hash",
        purpose="register",
        expires_at=datetime.utcnow() + timedelta(minutes=10),
        is_used=False,
    )
    mock_repo = mock_repo_class.return_value
    mock_repo.get_active_otp = AsyncMock(return_value=otp)
    mock_repo.get_user_by_email = AsyncMock(return_value=user)

    service = AuthService(mock_db_session)
    with (
        patch("app.services.auth_service.verify_otp", return_value=True),
        patch(
            "app.services.auth_service.email_service.send_welcome_email",
            new_callable=AsyncMock,
        ) as send_welcome_email,
    ):
        await service.verify_email(VerifyOTPRequest(email=user.email, otp="123456"))

    assert user.is_verified is True
    assert otp.is_used is True
    mock_db_session.commit.assert_awaited_once()
    send_welcome_email.assert_awaited_once_with(user.email, user.name)


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_reset_password_requires_reset_purpose_otp(mock_repo_class, mock_db_session):
    email = "alice@example.com"
    mock_repo = mock_repo_class.return_value
    mock_repo.get_active_otp = AsyncMock(return_value=None)

    service = AuthService(mock_db_session)
    payload = ResetPasswordRequest(
        email=email,
        otp="123456",
        new_password="NewSecureP@ssword123!",
    )
    with pytest.raises(OTPExpiredException):
        await service.reset_password(payload)

    mock_repo.get_active_otp.assert_awaited_once_with(email, "reset_password")
    mock_repo.get_user_by_email.assert_not_called()
    mock_db_session.commit.assert_not_awaited()


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_reset_password_rejects_incorrect_otp(mock_repo_class, mock_db_session):
    user = User(
        id=22,
        name="Alice",
        email="alice@example.com",
        phone="+1234567890",
        password_hash="original-hash",
        role="user",
        is_verified=True,
        is_active=True,
    )
    otp = EmailOTP(
        id=3,
        user_id=user.id,
        email=user.email,
        otp_code="stored-hash",
        purpose="reset_password",
        expires_at=datetime.utcnow() + timedelta(minutes=10),
        is_used=False,
    )
    mock_repo = mock_repo_class.return_value
    mock_repo.get_active_otp = AsyncMock(return_value=otp)
    mock_repo.get_user_by_email = AsyncMock(return_value=user)

    service = AuthService(mock_db_session)
    payload = ResetPasswordRequest(
        email=user.email,
        otp="123456",
        new_password="NewSecureP@ssword123!",
    )
    with patch("app.services.auth_service.verify_otp", return_value=False):
        with pytest.raises(OTPInvalidException):
            await service.reset_password(payload)

    assert user.password_hash == "original-hash"
    assert otp.is_used is False
    mock_db_session.commit.assert_not_awaited()


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_resend_reset_otp_uses_password_reset_email(mock_repo_class, mock_db_session):
    user = User(
        id=23,
        name="Alice",
        email="alice@example.com",
        phone="+1234567890",
        password_hash="hashed",
        role="user",
        is_verified=True,
        is_active=True,
    )
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_email = AsyncMock(return_value=user)
    mock_repo.create_otp = AsyncMock()

    service = AuthService(mock_db_session)
    payload = ResendOTPRequest(email=user.email, purpose="reset_password")
    with (
        patch(
            "app.services.auth_service.email_service.send_password_reset_email",
            new_callable=AsyncMock,
        ) as send_reset_email,
        patch(
            "app.services.auth_service.email_service.send_otp_email",
            new_callable=AsyncMock,
        ) as send_otp_email,
    ):
        await service.resend_verification_otp(payload)

    saved_otp = mock_repo.create_otp.await_args.args[0]
    assert saved_otp.purpose == "reset_password"
    send_reset_email.assert_awaited_once_with(user.email, ANY)
    send_otp_email.assert_not_awaited()


@pytest.mark.asyncio
async def test_get_active_otp_excludes_expired_codes(mock_db_session):
    mock_db_session.execute = AsyncMock(
        return_value=MagicMock(scalar_one_or_none=MagicMock(return_value=None))
    )

    await AuthRepository(mock_db_session).get_active_otp("alice@example.com", "register")

    query = mock_db_session.execute.await_args.args[0]
    assert "otp_tokens.expires_at" in str(query)


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
@patch("app.services.auth_service.email_service.send_otp_email", new_callable=AsyncMock)
async def test_register_without_phone_skips_phone_duplicate_check(
    mock_send_email, mock_repo_class, mock_db_session
):
    mock_repo = mock_repo_class.return_value
    mock_repo.get_user_by_email = AsyncMock(return_value=None)
    mock_repo.get_user_by_phone = AsyncMock(return_value=User(id=1, email="existing@example.com", phone=None))
    mock_repo.create_user = AsyncMock()
    mock_repo.create_otp = AsyncMock()

    service = AuthService(mock_db_session)
    payload = RegisterRequest(
        name="Alice",
        email="alice.nophone@example.com",
        phone="   ",
        password="SecureP@ssword123!",
    )

    user = await service.register(payload)

    assert user.phone is None
    mock_repo.get_user_by_phone.assert_not_awaited()
    mock_db_session.commit.assert_awaited_once()
    mock_send_email.assert_awaited_once_with("alice.nophone@example.com", ANY)


@pytest.mark.asyncio
async def test_get_user_by_phone_returns_none_for_empty_or_null(mock_db_session):
    mock_db_session.execute = AsyncMock()
    repo = AuthRepository(mock_db_session)

    assert await repo.get_user_by_phone(None) is None
    assert await repo.get_user_by_phone("") is None
    mock_db_session.execute.assert_not_called()


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
@patch("app.services.auth_service.email_service.send_welcome_email", new_callable=AsyncMock)
async def test_verify_email_accepts_dev_bypass_otp_in_development(
    mock_welcome_email, mock_repo_class, mock_db_session
):
    from app.core.config import settings

    user = User(
        id=24,
        name="Dev User",
        email="dev@example.com",
        password_hash="hashed",
        role="user",
        is_verified=False,
        is_active=True,
    )
    mock_repo = mock_repo_class.return_value
    mock_repo.get_active_otp = AsyncMock(return_value=None)
    mock_repo.get_user_by_email = AsyncMock(return_value=user)

    service = AuthService(mock_db_session)
    with (
        patch.object(settings, "ENVIRONMENT", "development"),
        patch.object(settings, "DEBUG", True),
        patch.object(settings, "DEV_BYPASS_OTP", "123456"),
    ):
        verified_user = await service.verify_email(VerifyOTPRequest(email=user.email, otp="123456"))

    assert verified_user.is_verified is True
    mock_db_session.commit.assert_awaited_once()
    mock_welcome_email.assert_awaited_once_with(user.email, user.name)


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_verify_email_rejects_dev_bypass_otp_in_production(mock_repo_class, mock_db_session):
    from app.core.config import settings

    otp = EmailOTP(
        id=4,
        user_id=25,
        email="prod@example.com",
        otp_code="stored-hash",
        purpose="register",
        expires_at=datetime.utcnow() + timedelta(minutes=10),
        is_used=False,
    )
    mock_repo = mock_repo_class.return_value
    mock_repo.get_active_otp = AsyncMock(return_value=otp)

    service = AuthService(mock_db_session)
    with (
        patch.object(settings, "ENVIRONMENT", "production"),
        patch.object(settings, "DEBUG", False),
        patch.object(settings, "DEV_BYPASS_OTP", "123456"),
        patch("app.services.auth_service.verify_otp", return_value=False),
    ):
        with pytest.raises(OTPInvalidException):
            await service.verify_email(VerifyOTPRequest(email="prod@example.com", otp="123456"))


@pytest.mark.asyncio
@patch("app.services.auth_service.AuthRepository")
async def test_reset_password_accepts_dev_bypass_otp_in_development(mock_repo_class, mock_db_session):
    from app.core.config import settings

    user = User(
        id=26,
        name="Dev Reset",
        email="resetdev@example.com",
        password_hash="old-hash",
        role="user",
        is_verified=True,
        is_active=True,
    )
    mock_repo = mock_repo_class.return_value
    mock_repo.get_active_otp = AsyncMock(return_value=None)
    mock_repo.get_user_by_email = AsyncMock(return_value=user)

    service = AuthService(mock_db_session)
    payload = ResetPasswordRequest(
        email=user.email,
        otp="123456",
        new_password="NewSecureP@ssword123!",
    )
    with (
        patch.object(settings, "ENVIRONMENT", "development"),
        patch.object(settings, "DEBUG", True),
        patch.object(settings, "DEV_BYPASS_OTP", "123456"),
    ):
        await service.reset_password(payload)

    assert user.password_hash != "old-hash"
    mock_db_session.commit.assert_awaited_once()
