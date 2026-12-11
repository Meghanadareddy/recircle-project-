# Bridge module to prevent duplicate implementation patterns
from app.core.events import event_bus

__all__ = ["event_bus"]
