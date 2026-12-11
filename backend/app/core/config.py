
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):

    # App Settings
    APP_NAME: str = "ReCircle Waste Recycling Platform"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    VERSION: str = "1.0.0"
    DEV_BYPASS_OTP: str = ""

    # MySQL Configuration
    DATABASE_URL: str = Field(
        default="mysql+asyncmy://root@localhost/recircle",
        description="Async MySQL Connection string"
    )

    # Redis Configuration
    REDIS_URL: str = "redis://localhost:6379/0"

    # Security Configuration
    JWT_SECRET_KEY: str = "change_this_secret_key"
    JWT_REFRESH_SECRET_KEY: str = "change_this_refresh_secret_key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # SMTP Configuration
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = ""
    SMTP_FROM_EMAIL: str = ""
    SMTP_FROM_NAME: str = "ReCircle Platform"
    SMTP_TLS: bool = True
    SMTP_SSL: bool = False

    # External Integrations
    CLOUDINARY_URL: str = ""
    GOOGLE_MAPS_API_KEY: str = ""
    FAST2SMS_API_KEY: str = ""

    # Rate Limiting
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_WINDOW_SECONDS: int = 60

    model_config = SettingsConfigDict(
        env_file=BACKEND_ENV_FILE,
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()
