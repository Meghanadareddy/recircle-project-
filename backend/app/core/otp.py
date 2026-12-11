import secrets

from app.core.security import hash_password, verify_password


def generate_secure_otp() -> str:
    """
    Generates a cryptographically secure 6-digit numeric OTP string.
    Uses Python's secrets module to guarantee random distribution.
    """
    # Generates a random number in range [100000, 999999]
    generator = secrets.SystemRandom()
    return str(generator.randint(100000, 999999))

def hash_otp(otp_code: str) -> str:
    """Hashes the OTP code using Argon2id to ensure secure database storage."""
    return hash_password(otp_code)

def verify_otp(plain_otp: str, hashed_otp: str) -> bool:
    """Verifies a plain-text OTP code against its database hash value."""
    return verify_password(plain_otp, hashed_otp)
