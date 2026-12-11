from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.core.logger import logger


class AppException(Exception):
    """Base application exception for custom business logic errors."""
    def __init__(self, code: str, message: str, status_code: int = status.HTTP_400_BAD_REQUEST, details: Any = None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details
        super().__init__(self.message)

class CredentialsException(AppException):
    def __init__(self, message: str = "Invalid credentials."):
        super().__init__(
            code="INVALID_CREDENTIALS",
            message=message,
            status_code=status.HTTP_401_UNAUTHORIZED
        )

class TokenExpiredException(AppException):
    def __init__(self, message: str = "Access token has expired."):
        super().__init__(
            code="TOKEN_EXPIRED",
            message=message,
            status_code=status.HTTP_401_UNAUTHORIZED
        )

class UserExistsException(AppException):
    def __init__(self, message: str = "User with this email or phone already exists."):
        super().__init__(
            code="USER_ALREADY_EXISTS",
            message=message,
            status_code=status.HTTP_409_CONFLICT
        )

class OTPExpiredException(AppException):
    def __init__(self, message: str = "Verification code has expired."):
        super().__init__(
            code="OTP_EXPIRED",
            message=message,
            status_code=status.HTTP_400_BAD_REQUEST
        )

class OTPInvalidException(AppException):
    def __init__(self, message: str = "Verification code is incorrect."):
        super().__init__(
            code="OTP_INVALID",
            message=message,
            status_code=status.HTTP_400_BAD_REQUEST
        )

class NotFoundException(AppException):
    def __init__(self, message: str = "Requested resource not found."):
        super().__init__(
            code="NOT_FOUND",
            message=message,
            status_code=status.HTTP_404_NOT_FOUND
        )

class PermissionDeniedException(AppException):
    def __init__(self, message: str = "Permission denied."):
        super().__init__(
            code="PERMISSION_DENIED",
            message=message,
            status_code=status.HTTP_403_FORBIDDEN
        )

def register_exception_handlers(app: FastAPI) -> None:
    """Registers global exception handlers on the FastAPI app instance."""
    
    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException) -> JSONResponse:
        logger.error(
            "Business exception occurred",
            path=request.url.path,
            code=exc.code,
            message=exc.message,
            status_code=exc.status_code
        )
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "error": {
                    "code": exc.code,
                    "message": exc.message,
                    "details": exc.details
                }
            }
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
        errors = exc.errors()
        logger.warning(
            "Validation exception occurred",
            path=request.url.path,
            errors=errors
        )
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={
                "success": False,
                "error": {
                    "code": "VALIDATION_ERROR",
                    "message": "Input validation failed.",
                    "details": [{
                        "field": ".".join(map(str, err["loc"][1:])),
                        "message": err["msg"]
                    } for err in errors]
                }
            }
        )

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        # Log stack trace in structured logger, but shield user from it
        logger.critical(
            "Unhandled system exception occurred",
            path=request.url.path,
            error=str(exc),
            exc_info=True
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "error": {
                    "code": "INTERNAL_SERVER_ERROR",
                    "message": "An unexpected error occurred. Please try again later.",
                    "details": None
                }
            }
        )
