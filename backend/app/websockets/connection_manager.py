from typing import Any

from fastapi import WebSocket

from app.core.logger import logger


class ConnectionManager:
    def __init__(self) -> None:
        # Room based tracking mapping: room_name -> set of connections
        self.active_rooms: dict[str, set[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, room: str) -> None:
        """Accepts the incoming websocket connection and mounts it into the target room."""
        await websocket.accept()
        if room not in self.active_rooms:
            self.active_rooms[room] = set()
        self.active_rooms[room].add(websocket)
        logger.info("WebSocket connected and mounted to room", room=room, active_connections=len(self.active_rooms[room]))

    def disconnect(self, websocket: WebSocket, room: str) -> None:
        """Removes connection from room pool and triggers cleanup."""
        if room in self.active_rooms:
            self.active_rooms[room].discard(websocket)
            if not self.active_rooms[room]:
                del self.active_rooms[room]
            logger.info("WebSocket disconnected and pruned from room", room=room)

    async def broadcast_to_room(self, room: str, message: dict[str, Any]) -> None:
        """
        Sends a serialized JSON message payload to all active connections in the room.
        Prunes dead connections automatically on send failures.
        """
        if room not in self.active_rooms:
            return

        dead_connections = set()
        connections = list(self.active_rooms[room])
        for connection in connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.error("Failed to transmit WS frame. Queueing disconnect cleanup.", error=str(e))
                dead_connections.add(connection)

        # Cleanup dead channels
        for dead in dead_connections:
            self.disconnect(dead, room)

# Global shared instance
ws_manager = ConnectionManager()
