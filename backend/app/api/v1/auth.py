from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.core.responses import success_response
from app.core.session import SessionManager
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    ResendOTPRequest,
    ResetPasswordRequest,
    TokenResponseData,
    UserResponseData,
    VerifyOTPRequest,
    VerifyResetOTPRequest,
)
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication & Session Governance"])

@router.post(
    "/register", 
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account"
)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    user = await service.register(payload)
    user_data = UserResponseData.model_validate(user)
    return success_response(
        data=user_data.model_dump(),
        message="Registration successful. A verification OTP has been sent to your email.",
        status_code=status.HTTP_201_CREATED
    )

@router.post(
    "/verify-email", 
    status_code=status.HTTP_200_OK,
    summary="Verify account email using OTP"
)
async def verify_email(payload: VerifyOTPRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    user = await service.verify_email(payload)

    # Issue session tokens so user is logged in upon verification
    from app.core.security import create_access_token, create_refresh_token
    from app.core.session import SessionManager
    session_id = await SessionManager.create_session(user.id, "unknown", "unknown")
    subject = f"{user.id}:{session_id}"
    access_token = create_access_token(subject)
    refresh_token = create_refresh_token(subject)

    user_data = UserResponseData.model_validate(user)
    return success_response(
        data={
            "user": user_data.model_dump(),
            "tokens": {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
            },
        },
        message="Email verification successful. Your account is now active.",
    )

@router.post(
    "/verify-otp", 
    status_code=status.HTTP_200_OK,
    summary="Verify account email using OTP (Alias)"
)
async def verify_otp(payload: VerifyOTPRequest, db: AsyncSession = Depends(get_db)):
    return await verify_email(payload, db)

@router.post(
    "/resend-verification",
    status_code=status.HTTP_200_OK,
    summary="Generate and resend email verification OTP"
)
async def resend_verification(payload: ResendOTPRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    await service.resend_verification_otp(payload)
    return success_response(message="A new verification OTP has been sent to your email.")

@router.post(
    "/resend-otp",
    status_code=status.HTTP_200_OK,
    summary="Generate and resend email verification OTP (Alias)"
)
async def resend_otp(payload: ResendOTPRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    await service.resend_verification_otp(payload)
    return success_response(message="A new verification OTP has been sent to your email.")



@router.post(
    "/login", 
    status_code=status.HTTP_200_OK,
    summary="Authenticate user and issue Access & Refresh Tokens"
)
async def login(
    payload: LoginRequest, 
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    service = AuthService(db)
    ip_address = request.client.host if request.client else "unknown"
    user_agent = request.headers.get("User-Agent", "unknown")
    
    access_token, refresh_token, user = await service.login(payload, ip_address, user_agent)
    user_data = UserResponseData.model_validate(user)
    
    return success_response(
        data={
            "user": user_data.model_dump(),
            "tokens": {
                "access_token": access_token,
                "refresh_token": refresh_token,
                "token_type": "bearer",
            },
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
        },
        message="Login successful."
    )

@router.post(
    "/refresh-token", 
    status_code=status.HTTP_200_OK,
    summary="Rotate Refresh Token and issue new Access Token"
)
async def refresh_token(
    payload: RefreshTokenRequest, 
    request: Request,
    db: AsyncSession = Depends(get_db)
):
    service = AuthService(db)
    ip_address = request.client.host if request.client else "unknown"
    user_agent = request.headers.get("User-Agent", "unknown")
    
    access_token, refresh_token, user = await service.refresh_token(
        payload.refresh_token, 
        ip_address, 
        user_agent
    )
    user_data = UserResponseData.model_validate(user)
    
    token_data = TokenResponseData(
        access_token=access_token,
        refresh_token=refresh_token,
        user=user_data
    )
    return success_response(
        data=token_data.model_dump(),
        message="Tokens rotated and refreshed successfully."
    )

@router.post(
    "/logout",
    status_code=status.HTTP_200_OK,
    summary="Invalidate current Refresh Token / Session"
)
async def logout(
    request: Request,
    current_user: User = Depends(get_current_user)
):
    # Retrieve current session ID from JWT token header parameter
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    from app.core.security import verify_access_token
    try:
        subject = verify_access_token(token)
        if ":" in subject:
            _, session_id = subject.split(":", 1)
            await SessionManager.revoke_session(current_user.id, session_id)
    except Exception:
        pass
        
    return success_response(message="Logout successful.")

@router.post(
    "/logout-all",
    status_code=status.HTTP_200_OK,
    summary="Logout from every active device session"
)
async def logout_all(current_user: User = Depends(get_current_user)):
    await SessionManager.revoke_all_sessions(current_user.id)
    return success_response(message="Logout from all active device sessions complete.")

@router.get(
    "/me", 
    status_code=status.HTTP_200_OK,
    summary="Retrieve authenticated user profile"
)
async def get_me(current_user: User = Depends(get_current_user)):
    user_data = UserResponseData.model_validate(current_user)
    return success_response(
        data=user_data.model_dump(),
        message="User profile retrieved successfully."
    )

@router.post(
    "/forgot-password", 
    status_code=status.HTTP_200_OK,
    summary="Send Email OTP for password recovery"
)
async def forgot_password(payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    await service.forgot_password(payload)
    return success_response(
        message="If the email exists, a password reset verification code has been dispatched."
    )

@router.post(
    "/verify-reset-otp",
    status_code=status.HTTP_200_OK,
    summary="Verify password reset OTP code validity"
)
async def verify_reset_otp(payload: VerifyResetOTPRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    await service.verify_reset_otp(payload)
    return success_response(message="Password reset OTP code is valid.")

@router.post(
    "/reset-password", 
    status_code=status.HTTP_200_OK,
    summary="Reset account password using OTP"
)
async def reset_password(payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    await service.reset_password(payload)
    return success_response(
        message="Password has been reset successfully."
    )

@router.post(
    "/change-password",
    status_code=status.HTTP_200_OK,
    summary="Change password for currently authenticated user"
)
async def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    service = AuthService(db)
    await service.change_password(current_user, payload)
    return success_response(message="Password changed. All other device sessions have been logged out.")

@router.get(
    "/verification-status",
    status_code=status.HTTP_200_OK,
    summary="Check email verification status"
)
async def get_verification_status(current_user: User = Depends(get_current_user)):
    data = {
        "email": current_user.email,
        "is_verified": current_user.is_verified
    }
    return success_response(
        data=data,
        message="Email verification status retrieved."
    )

@router.get(
    "/sessions",
    status_code=status.HTTP_200_OK,
    summary="Retrieve all active login sessions"
)
async def get_sessions(current_user: User = Depends(get_current_user)):
    sessions = await SessionManager.get_active_sessions(current_user.id)
    return success_response(
        data=sessions,
        message="Active device sessions retrieved."
    )

@router.delete(
    "/sessions/{session_id}",
    status_code=status.HTTP_200_OK,
    summary="Logout a specific device/session ID"
)
async def revoke_session(
    session_id: str,
    current_user: User = Depends(get_current_user)
):
    success = await SessionManager.revoke_session(current_user.id, session_id)
    if not success:
        return success_response(message="Session not found or already closed.")
    return success_response(message="Target device session revoked successfully.")

@router.delete(
    "/sessions",
    status_code=status.HTTP_200_OK,
    summary="Logout from all active sessions"
)
async def revoke_all_sessions(current_user: User = Depends(get_current_user)):
    await SessionManager.revoke_all_sessions(current_user.id)
    return success_response(message="All active device sessions revoked.")

@router.get(
    "/security",
    status_code=status.HTTP_200_OK,
    summary="Retrieve account security information"
)
async def get_security_info(current_user: User = Depends(get_current_user)):
    data = {
        "role": current_user.role,
        "is_verified": current_user.is_verified,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "updated_at": current_user.updated_at
    }
    return success_response(data=data, message="Account security details retrieved.")

@router.post(
    "/security/revoke-tokens",
    status_code=status.HTTP_200_OK,
    summary="Revoke all active tokens (force logout)"
)
async def security_revoke_tokens(current_user: User = Depends(get_current_user)):
    await SessionManager.revoke_all_sessions(current_user.id)
    return success_response(message="All active session tokens revoked successfully.")

@router.get(
    "/security/login-history",
    status_code=status.HTTP_200_OK,
    summary="Retrieve recent login activity history logs"
)
async def get_login_history(current_user: User = Depends(get_current_user)):
    logs = await SessionManager.get_login_history(current_user.id)
    return success_response(
        data=logs,
        message="Recent login attempts history retrieved."
    )
