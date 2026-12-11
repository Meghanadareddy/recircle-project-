from abc import ABC, abstractmethod
from typing import Any

from app.core.logger import logger


class BasePushProvider(ABC):
    @abstractmethod
    async def send_push_notification(
        self, 
        fcm_token: str, 
        title: str, 
        body: str, 
        data: dict[str, Any] | None = None
    ) -> bool:
        """Sends a push notification to a device token."""
        pass

class FCMProvider(BasePushProvider):
    async def send_push_notification(
        self, 
        fcm_token: str, 
        title: str, 
        body: str, 
        data: dict[str, Any] | None = None
    ) -> bool:
        """
        Mocked Firebase Cloud Messaging push dispatch.
        Simulates network IO and returns status flag.
        """
        logger.info(
            "FCM push provider dispatching payload", 
            token=fcm_token[:15] + "...", 
            title=title, 
            data=data
        )
        # Simulate successful transmission
        return True

# Default active push provider instance
push_provider: BasePushProvider = FCMProvider()
