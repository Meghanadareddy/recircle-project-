from datetime import UTC, datetime, timedelta
from typing import Any

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from jose import jwt
from jose.exceptions import ExpiredSignatureError, JWTError

from app.core.config import settings
from app.core.exceptions import CredentialsException, TokenExpiredException

# Argon2 Password Hashing Config (Argon2id default settings)
pwd_context = PasswordHasher()

def hash_password(password: str) -> str:
    """Hashes a password using Argon2id."""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a password hash against the plain text value."""
    try:
        return pwd_context.verify(hashed_password, plain_password)
    except VerifyMismatchError:
        return False
    except Exception:
        return False

def create_access_token(subject: str | Any, expires_delta: timedelta | None = None) -> str:
    """Generates a JWT access token for the subject (user ID)."""
    if expires_delta:
        expire = datetime.now(UTC) + expires_delta
    else:
        expire = datetime.now(UTC) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "type": "access"
    }
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt

def create_refresh_token(subject: str | Any, expires_delta: timedelta | None = None) -> str:
    """Generates a JWT refresh token for the subject (user ID)."""
    if expires_delta:
        expire = datetime.now(UTC) + expires_delta
    else:
        expire = datetime.now(UTC) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "type": "refresh"
    }
    encoded_jwt = jwt.encode(to_encode, settings.JWT_REFRESH_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt

def verify_access_token(token: str) -> str:
    """
    Decodes and validates a JWT access token.
    Returns the subject (user ID) if valid, raises an exception otherwise.
    """
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        token_type = payload.get("type")
        if token_type != "access":
            raise CredentialsException(message="Invalid token type.")
        user_id = payload.get("sub")
        if user_id is None:
            raise CredentialsException(message="Missing subject claim.")
        return str(user_id)
    except ExpiredSignatureError:
        raise TokenExpiredException() from None
    except (JWTError, ValueError):
        raise CredentialsException(message="Token signature verification failed.") from None

def verify_refresh_token(token: str) -> str:
    """
    Decodes and validates a JWT refresh token.
    Returns the subject (user ID) if valid, raises an exception otherwise.
    """
    try:
        payload = jwt.decode(token, settings.JWT_REFRESH_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        token_type = payload.get("type")
        if token_type != "refresh":
            raise CredentialsException(message="Invalid token type.")
        user_id = payload.get("sub")
        if user_id is None:
            raise CredentialsException(message="Missing subject claim.")
        return str(user_id)
    except ExpiredSignatureError:
        raise TokenExpiredException(message="Refresh token has expired.") from None
    except (JWTError, ValueError):
        raise CredentialsException(message="Refresh token verification failed.") from None
