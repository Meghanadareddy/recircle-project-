from typing import Any

from fastapi import WebSocket

from app.core.logger import logger


class ChatConnectionManager:
    def __init__(self) -> None:
        # Chat room mapping: chat_pickup_id -> set of active connections
        self.active_rooms: dict[str, set[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room: str) -> None:
        """Accepts and mounts connection under the target chat room."""
        await websocket.accept()
        if room not in self.active_rooms:
            self.active_rooms[room] = set()
        self.active_rooms[room].add(websocket)
        logger.info("WebSocket client connected to chat room", room=room, active_connections=len(self.active_rooms[room]))

    def disconnect(self, websocket: WebSocket, room: str) -> None:
        """Prunes disconnected websocket client channels."""
        if room in self.active_rooms:
            self.active_rooms[room].discard(websocket)
            if not self.active_rooms[room]:
                del self.active_rooms[room]
            logger.info("WebSocket client pruned from chat room", room=room)

    async def broadcast_to_room(self, room: str, message: dict[str, Any]) -> None:
        """Sends JSON frame to all active chat clients in the room."""
        if room not in self.active_rooms:
            return

        dead_connections = set()
        connections = list(self.active_rooms[room])
        for connection in connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error("Failed to transmit chat frame. Queueing cleanup.", error=str(e))
                dead_connections.add(connection)

        for dead in dead_connections:
            self.disconnect(dead, room)

# Global shared chat socket manager
chat_ws_manager = ChatConnectionManager()
