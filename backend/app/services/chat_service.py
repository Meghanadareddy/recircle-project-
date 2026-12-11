from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException, PermissionDeniedException
from app.models.chat_message import ChatMessage
from app.repositories.chat_repository import ChatRepository
from app.repositories.factory_repository import FactoryRepository
from app.repositories.pickup_repository import PickupRepository
from app.schemas.chat import ChatMessageSend
from app.websockets.chat_manager import chat_ws_manager


class ChatService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = ChatRepository(db)
        self.pickup_repo = PickupRepository(db)
        self.factory_repo = FactoryRepository(db)

    async def _assert_participant_and_get_receiver(self, pickup_id: int, sender_id: int) -> int:
        """
        Asserts the sender is an authorized participant in the pickup chat (lister or factory owner).
        Returns the receiver user ID.
        """
        pickup = await self.pickup_repo.get_request_by_id(pickup_id)
        if not pickup:
            raise NotFoundException(message="Pickup request not found.")

        # Lister owner check
        is_lister = pickup.listing.user_id == sender_id
        
        # Factory owner check
        is_factory_owner = False
        factory = await self.factory_repo.get_factory_by_id(pickup.factory_id)
        if factory and factory.user_id == sender_id:
            is_factory_owner = True

        if not is_lister and not is_factory_owner:
            raise PermissionDeniedException(message="Unauthorized. You are not a participant in this pickup.")

        # If sender is lister, receiver is factory owner, and vice versa
        if is_lister:
            if not factory:
                raise NotFoundException(message="Factory details not found.")
            return factory.user_id
        else:
            return pickup.listing.user_id

    async def send_chat_message(self, pickup_id: int, sender_id: int, payload: ChatMessageSend) -> ChatMessage:
        """
        Saves a new chat message to the database database.
        Broadcasts message JSON payloads asynchronously to connected room WebSocket clients.
        """
        receiver_id = await self._assert_participant_and_get_receiver(pickup_id, sender_id)

        msg = ChatMessage(
            pickup_request_id=pickup_id,
            sender_id=sender_id,
            receiver_id=receiver_id,
            message=payload.message,
            is_read=False
        )

        saved_msg = await self.repository.save_message(msg)
        await self.db.commit()

        # Notify recipient user of new chat message (Event 13)
        try:
            from app.models.user import User
            from app.services.notification_service import NotificationService
            res_sender = await self.db.execute(select(User).where(User.id == sender_id))
            sender_obj = res_sender.scalar_one_or_none()
            sender_name = sender_obj.name if sender_obj else "Someone"

            notif_service = NotificationService(self.db)
            msg_snippet = payload.message[:60] + ("..." if len(payload.message) > 60 else "")
            await notif_service.create_notification(
                user_id=receiver_id,
                title="New Message",
                body=f"{sender_name}: {msg_snippet}",
                type="chat",
                reference_id=pickup_id,
                reference_type="pickup_request",
                deduplicate=False
            )
        except Exception:
            pass

        # Broadcast real-time message event frame
        room = f"chat_{pickup_id}"
        await chat_ws_manager.broadcast_to_room(
            room=room,
            message={
                "event": "message",
                "message_id": saved_msg.id,
                "pickup_id": pickup_id,
                "sender_id": sender_id,
                "receiver_id": receiver_id,
                "message": payload.message,
                "created_at": saved_msg.created_at.isoformat()
            }
        )

        return saved_msg

    async def get_conversation(
        self, 
        pickup_id: int, 
        user_id: int, 
        limit: int = 20, 
        offset: int = 0
    ) -> tuple[list[ChatMessage], int]:
        """
        Retrieves message logs inside a pickup room.
        Automatically marks incoming unread messages as read.
        """
        # Assert participant checks
        await self._assert_participant_and_get_receiver(pickup_id, user_id)

        # Mark read
        await self.repository.mark_messages_as_read(pickup_id, user_id)
        await self.db.commit()

        # List conversation
        return await self.repository.list_conversation_messages(pickup_id, limit, offset)

    async def mark_message_read(self, message_id: int, user_id: int) -> ChatMessage:
        """Marks a single chat message as read (Receiver only)."""
        tx = await self.repository.get_message_by_id(message_id)
        if not tx:
            raise NotFoundException(message="Chat message not found.")
        if tx.receiver_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. Only receiver can mark as read.")

        tx.is_read = True
        await self.db.commit()
        return tx

    async def mark_all_messages_read(self, pickup_id: int, user_id: int) -> int:
        """Marks all incoming messages in a pickup conversation as read."""
        # Assert participant
        await self._assert_participant_and_get_receiver(pickup_id, user_id)
        count = await self.repository.mark_messages_as_read(pickup_id, user_id)
        await self.db.commit()
        return count

    async def get_message_details(self, message_id: int, user_id: int) -> ChatMessage:
        """Retrieves details of a specific message. Enforces ownership check."""
        tx = await self.repository.get_message_by_id(message_id)
        if not tx:
            raise NotFoundException(message="Chat message not found.")
        if tx.sender_id != user_id and tx.receiver_id != user_id:
            raise PermissionDeniedException(message="Unauthorized. You are not a participant in this conversation.")
        return tx

    async def get_participants(self, pickup_id: int, user_id: int) -> dict:
        """Retrieves participant profiles (Lister and Factory operator)."""
        receiver_id = await self._assert_participant_and_get_receiver(pickup_id, user_id)
        
        # Load user objects
        from app.models.user import User
        res_sender = await self.db.execute(select(User).where(User.id == user_id))
        sender = res_sender.scalar_one()

        res_receiver = await self.db.execute(select(User).where(User.id == receiver_id))
        receiver = res_receiver.scalar_one()

        return {
            "participants": [
                {
                    "user_id": sender.id,
                    "name": sender.name,
                    "role": sender.role,
                    "avatar_url": sender.avatar_url
                },
                {
                    "user_id": receiver.id,
                    "name": receiver.name,
                    "role": receiver.role,
                    "avatar_url": receiver.avatar_url
                }
            ]
        }
