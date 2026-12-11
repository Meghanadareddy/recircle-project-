
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.chat_message import ChatMessage


class ChatRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def save_message(self, msg: ChatMessage) -> ChatMessage:
        """Saves a new chat message to the database."""
        self.db.add(msg)
        await self.db.flush()
        # Eager load sender/receiver for JSON return values
        query = select(ChatMessage).where(ChatMessage.id == msg.id).options(
            selectinload(ChatMessage.sender),
            selectinload(ChatMessage.receiver)
        )
        res = await self.db.execute(query)
        return res.scalar_one()

    async def get_message_by_id(self, msg_id: int) -> ChatMessage | None:
        """Retrieves a chat message by its primary key ID."""
        query = select(ChatMessage).where(ChatMessage.id == msg_id).options(
            selectinload(ChatMessage.sender),
            selectinload(ChatMessage.receiver)
        )
        res = await self.db.execute(query)
        return res.scalar_one_or_none()

    async def list_conversation_messages(
        self, 
        pickup_request_id: int, 
        limit: int = 20, 
        offset: int = 0
    ) -> tuple[list[ChatMessage], int]:
        """Lists message logs inside a specific conversation room (Pickup Request)."""
        query = select(ChatMessage).where(ChatMessage.pickup_request_id == pickup_request_id)

        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        count_res = await self.db.execute(count_query)
        total = count_res.scalar_one_or_none() or 0

        # Paginated results (order oldest first for standard chat timelines)
        query = query.options(
            selectinload(ChatMessage.sender),
            selectinload(ChatMessage.receiver)
        ).order_by(ChatMessage.created_at.asc()).offset(offset).limit(limit)
        
        result = await self.db.execute(query)
        return list(result.scalars().all()), total

    async def mark_messages_as_read(self, pickup_request_id: int, receiver_id: int) -> int:
        """Marks incoming chat messages in a room as read."""
        query = (
            update(ChatMessage)
            .where(
                ChatMessage.pickup_request_id == pickup_request_id,
                ChatMessage.receiver_id == receiver_id,
                ChatMessage.is_read.is_(False)
            )
            .values(is_read=True)
        )
        res = await self.db.execute(query)
        await self.db.flush()
        return getattr(res, "rowcount", 0) or 0
