import asyncio
from typing import Any, Callable

from app.core.logger import logger


class DomainEventBus:
    def __init__(self) -> None:
        self._subscribers: dict[str, list[Callable[..., Any]]] = {}

    def subscribe(self, event_type: str, handler: Callable[..., Any]) -> None:
        """Subscribes an event handler callback to a specific domain event type."""
        if event_type not in self._subscribers:
            self._subscribers[event_type] = []
        self._subscribers[event_type].append(handler)
        logger.info("Event handler registered", event_type=event_type)

    async def publish(self, event_type: str, *args: Any, **kwargs: Any) -> None:
        """
        Asynchronously publishes a domain event payload.
        Invokes all registered handlers concurrently.
        """
        handlers = self._subscribers.get(event_type, [])
        if not handlers:
            return

        tasks = []
        for handler in handlers:
            if asyncio.iscoroutinefunction(handler):
                tasks.append(handler(*args, **kwargs))
            else:
                # Wrap sync call in a thread or task
                tasks.append(asyncio.to_thread(handler, *args, **kwargs))
        
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
            logger.info("Domain event published", event_type=event_type, handlers_count=len(handlers))

# Global shared event bus instance
event_bus = DomainEventBus()
