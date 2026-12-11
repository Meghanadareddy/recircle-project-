from datetime import datetime, timedelta
from decimal import Decimal

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.email import email_service
from app.core.exceptions import (
    CredentialsException,
    NotFoundException,
    OTPExpiredException,
    OTPInvalidException,
    PermissionDeniedException,
    UserExistsException,
)
from app.core.otp import generate_secure_otp, hash_otp, verify_otp
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
    verify_refresh_token,
)
from app.models.email_otp import EmailOTP
from app.models.factory import Factory
from app.models.user import User
from app.repositories.auth_repository import AuthRepository
from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    ResendOTPRequest,
    ResetPasswordRequest,
    VerifyOTPRequest,
    VerifyResetOTPRequest,
)


class AuthService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = AuthRepository(db)

    @staticmethod
    def _is_dev_bypass_otp(code_to_check: str) -> bool:
        """Allows configured bypass OTP only when running in local development debug mode."""
        return bool(
            settings.ENVIRONMENT == "development"
            and settings.DEBUG
            and settings.DEV_BYPASS_OTP
            and len(code_to_check) == 6
            and code_to_check.isdigit()
            and code_to_check == settings.DEV_BYPASS_OTP
        )

    async def _validate_otp_submission(
        self,
        email: str,
        purpose: str,
        code_to_check: str,
        expired_message: str | None = None,
    ) -> EmailOTP | None:
        """Validates an OTP code against the active stored token or dev bypass OTP."""
        otp = await self.repository.get_active_otp(email, purpose)
        if self._is_dev_bypass_otp(code_to_check):
            return otp
        if not otp:
            if expired_message:
                raise OTPExpiredException(message=expired_message)
            raise OTPExpiredException()
        if len(code_to_check) != 6 or not code_to_check.isdigit():
            raise OTPInvalidException()
        if not verify_otp(code_to_check, otp.otp_code):
            raise OTPInvalidException()
        return otp

    async def register(self, payload: RegisterRequest) -> User:
        """
        Orchestrates user registration:
        Checks existence, hashes passwords, generates/hashes OTP, and sends registration email.
        """
        # Check if email is already taken
        existing_email = await self.repository.get_user_by_email(payload.email)
        if existing_email:
            raise UserExistsException(message="User with this email already exists.")

        # Check if phone is already taken when a phone number is provided
        if payload.phone:
            existing_phone = await self.repository.get_user_by_phone(payload.phone)
            if existing_phone:
                raise UserExistsException(message="User with this phone number already exists.")

        # Hash the password
        hashed_pwd = hash_password(payload.password)

        # Assign actual requested role from payload
        assigned_role = payload.role if payload.role in ["user", "factory", "admin"] else "user"

        # Create new user instance (unverified)
        user = User(
            name=payload.name,
            email=payload.email,
            phone=payload.phone,
            address=payload.address,
            latitude=payload.latitude,
            longitude=payload.longitude,
            password_hash=hashed_pwd,
            role=assigned_role,
            is_verified=False,
            is_active=True
        )
        await self.repository.create_user(user)

        # If user registered as a factory, save the factory record in DB
        if assigned_role == "factory" or payload.factory_name:
            factory_title = payload.factory_name or payload.name
            factory_addr = payload.address or (f"{payload.city}, {payload.state}" if payload.city and payload.state else "Main Plant Facility")
            factory_city = payload.city or "Local Area"
            factory_state = payload.state or "State"
            factory_pincode = payload.pincode or "000000"
            factory_lat = payload.latitude if payload.latitude is not None else Decimal("19.0760")
            factory_lng = payload.longitude if payload.longitude is not None else Decimal("72.8777")

            factory = Factory(
                user_id=user.id,
                name=factory_title,
                description=f"Recycling processing center owned by {payload.name}",
                address=factory_addr,
                city=factory_city,
                state=factory_state,
                pincode=factory_pincode,
                latitude=factory_lat,
                longitude=factory_lng,
                contact_email=payload.email,
                contact_phone=payload.phone or "+910000000000",
                operating_hours={"mon": "08:00-20:00", "tue": "08:00-20:00", "wed": "08:00-20:00", "thu": "08:00-20:00", "fri": "08:00-20:00", "sat": "08:00-20:00"},
                rating=Decimal("5.00"),
                is_verified=True,
                is_active=True
            )
            self.db.add(factory)

        # Generate OTP
        otp_code = generate_secure_otp()
        hashed_code = hash_otp(otp_code)

        # Save OTP to database
        otp_token = EmailOTP(
            user_id=user.id,
            email=user.email,
            otp_code=hashed_code,
            purpose="register",
            expires_at=datetime.utcnow() + timedelta(minutes=10)
        )
        await self.repository.create_otp(otp_token)

        # Commit transaction
        await self.db.commit()

        # Send OTP email asynchronously in background
        await email_service.send_otp_email(user.email, otp_code)

        return user

    async def verify_email(self, payload: VerifyOTPRequest) -> User:
        """
        Verifies the user's email using the registration OTP code.
        Updates user status to verified and triggers the welcome email.
        """
        code_to_check = payload.otp_code or payload.otp or ""
        otp = await self._validate_otp_submission(payload.email, "register", code_to_check)

        # Retrieve and verify user
        user = await self.repository.get_user_by_email(payload.email)
        if not user:
            raise NotFoundException(message="Associated user account not found.")

        if otp and otp.user_id != user.id:
            raise OTPInvalidException()

        if otp:
            otp.is_used = True
        user.is_verified = True
        await self.db.commit()

        # Send welcome email
        await email_service.send_welcome_email(user.email, user.name)

        return user

    async def login(
        self, 
        payload: LoginRequest, 
        ip_address: str = "unknown", 
        user_agent: str = "unknown"
    ) -> tuple[str, str, User]:
        """
        Authenticates user credentials.
        Generates access and refresh token keys.
        """
        user = await self.repository.get_user_by_email(payload.email)
        if not user:
            raise CredentialsException()

        if not user.is_active:
            raise PermissionDeniedException(message="User account has been deactivated.")

        if not user.is_verified:
            # Generate and dispatch a fresh verification OTP for unverified user login attempt
            otp_code = generate_secure_otp()
            hashed_code = hash_otp(otp_code)
            otp_token = EmailOTP(
                user_id=user.id,
                email=user.email,
                otp_code=hashed_code,
                purpose="register",
                expires_at=datetime.utcnow() + timedelta(minutes=10)
            )
            await self.repository.create_otp(otp_token)
            await self.db.commit()
            await email_service.send_otp_email(user.email, otp_code)
            raise PermissionDeniedException(message="User account email verification is required.")

        if not verify_password(payload.password, user.password_hash):
            # Log failed login attempt
            from app.core.session import SessionManager
            await SessionManager.add_login_attempt(user.id, ip_address, user_agent, status="failed")
            raise CredentialsException()

        # Generate session in Redis
        from app.core.session import SessionManager
        session_id = await SessionManager.create_session(user.id, ip_address, user_agent)
        
        # Audit login
        await SessionManager.add_login_attempt(user.id, ip_address, user_agent, status="success")

        # Encode user_id and session_id into subject
        subject = f"{user.id}:{session_id}"
        access_token = create_access_token(subject)
        refresh_token = create_refresh_token(subject)

        return access_token, refresh_token, user

    async def forgot_password(self, payload: ForgotPasswordRequest) -> None:
        """
        Generates and sends a password recovery OTP code to the requested email.
        For security, this returns successfully even if the email does not exist.
        """
        user = await self.repository.get_user_by_email(payload.email)
        if not user:
            # Shield from email scanning attacks
            return

        # Generate and save password recovery OTP
        otp_code = generate_secure_otp()
        hashed_code = hash_otp(otp_code)

        otp_token = EmailOTP(
            user_id=user.id,
            email=user.email,
            otp_code=hashed_code,
            purpose="reset_password",
            expires_at=datetime.utcnow() + timedelta(minutes=10)
        )
        await self.repository.create_otp(otp_token)
        await self.db.commit()

        # Dispatch recovery email
        await email_service.send_password_reset_email(user.email, otp_code)

    async def reset_password(self, payload: ResetPasswordRequest) -> None:
        """Validates the password recovery OTP and updates the user's password."""
        code_to_check = payload.otp_code or payload.otp or ""
        otp = await self._validate_otp_submission(
            payload.email,
            "reset_password",
            code_to_check,
            expired_message="Reset password verification code expired or not found.",
        )

        # Update user password
        user = await self.repository.get_user_by_email(payload.email)
        if not user:
            raise NotFoundException(message="Associated user account not found.")

        user.password_hash = hash_password(payload.new_password)
        if otp:
            otp.is_used = True
        await self.db.commit()

    async def refresh_token(
        self, 
        refresh_token: str,
        ip_address: str = "unknown",
        user_agent: str = "unknown"
    ) -> tuple[str, str, User]:
        """
        Decodes the refresh token and generates a new access token 
        along with a rotated refresh token to prevent replay attacks.
        Checks old session validity, revokes it, and registers a rotated session.
        """
        subject = verify_refresh_token(refresh_token)
        session_id = None
        if ":" in subject:
            user_id_str, session_id = subject.split(":", 1)
        else:
            user_id_str = subject

        try:
            user_id = int(user_id_str)
        except ValueError:
            raise CredentialsException(message="Invalid token claims.") from None

        user = await self.repository.get_user_by_id(user_id)
        if not user:
            raise CredentialsException(message="User account no longer exists.")

        if not user.is_active:
            raise PermissionDeniedException(message="User account is deactivated.")

        from app.core.session import SessionManager
        if session_id:
            # Assert old session is valid before rotating
            if not await SessionManager.is_session_valid(user.id, session_id):
                raise CredentialsException(message="Session has expired or been revoked.")
            # Revoke old session (rotation/invalidation)
            await SessionManager.revoke_session(user.id, session_id)

        # Create new session for rotation
        new_session_id = await SessionManager.create_session(user.id, ip_address, user_agent)
        new_subject = f"{user.id}:{new_session_id}"

        # Rotate tokens
        new_access_token = create_access_token(new_subject)
        new_refresh_token = create_refresh_token(new_subject)

        return new_access_token, new_refresh_token, user

    async def resend_verification_otp(self, payload: ResendOTPRequest) -> None:
        """Generates and resends a verification OTP code to the requested email."""
        user = await self.repository.get_user_by_email(payload.email)
        if not user:
            raise NotFoundException(message="Associated user account not found.")

        if user.is_verified and payload.purpose == "register":
            from fastapi import status

            from app.core.exceptions import AppException
            raise AppException(
                code="EMAIL_ALREADY_VERIFIED",
                message="Email address is already verified.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Generate new OTP
        otp_code = generate_secure_otp()
        hashed_code = hash_otp(otp_code)

        otp_token = EmailOTP(
            user_id=user.id,
            email=user.email,
            otp_code=hashed_code,
            purpose=payload.purpose,
            expires_at=datetime.utcnow() + timedelta(minutes=10)
        )
        await self.repository.create_otp(otp_token)
        await self.db.commit()

        if payload.purpose == "reset_password":
            await email_service.send_password_reset_email(user.email, otp_code)
        else:
            await email_service.send_otp_email(user.email, otp_code)

    async def verify_reset_otp(self, payload: VerifyResetOTPRequest) -> None:
        """Verifies reset password OTP code validity."""
        code_to_check = payload.otp_code or payload.otp or ""
        await self._validate_otp_submission(
            payload.email,
            "reset_password",
            code_to_check,
            expired_message="Reset password verification code expired or not found.",
        )
        if self._is_dev_bypass_otp(code_to_check):
            user = await self.repository.get_user_by_email(payload.email)
            if not user:
                raise NotFoundException(message="Associated user account not found.")

    async def change_password(self, user: User, payload: ChangePasswordRequest) -> None:
        """Changes user account password and invalidates all active sessions (forced logout-all)."""
        if not verify_password(payload.old_password, user.password_hash):
            from fastapi import status

            from app.core.exceptions import AppException
            raise AppException(
                code="INVALID_PASSWORD",
                message="Old password verification failed.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # Update password hash
        user.password_hash = hash_password(payload.new_password)
        self.db.add(user)

        # Force revoke all other active device sessions
        from app.core.session import SessionManager
        await SessionManager.revoke_all_sessions(user.id)
        await self.db.commit()

