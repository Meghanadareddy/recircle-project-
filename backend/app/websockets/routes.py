import json
from decimal import Decimal

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, status

from app.core.dependencies import get_db
from app.core.logger import logger
from app.core.security import verify_access_token
from app.schemas.chat import ChatMessageSend
from app.schemas.pickup import GPSUpdatePayload
from app.services.chat_service import ChatService
from app.services.pickup_service import PickupService
from app.websockets.chat_manager import chat_ws_manager
from app.websockets.connection_manager import ws_manager

router = APIRouter(tags=["WebSockets System Tracking & Communications"])

def _get_user_id_from_token(token: str) -> int:
    subject = verify_access_token(token)
    if ":" in subject:
        user_id_str = subject.split(":", 1)[0]
    else:
        user_id_str = subject
    return int(user_id_str)

# ==========================================
# 1. Driver Tracking Endpoint
# ==========================================
@router.websocket("/ws/tracking/{pickup_id}")
async def tracking_ws_endpoint(websocket: WebSocket, pickup_id: int):
    """
    Real-time GPS tracking stream websocket.
    """
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Auth token missing.")
        return

    try:
        user_id = _get_user_id_from_token(token)
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Invalid credentials.")
        return

    room = f"pickup_{pickup_id}"
    await ws_manager.connect(websocket, room)

    try:
        while True:
            data = await websocket.receive_text()
            try:
                payload = json.loads(data)
                if "latitude" in payload and "longitude" in payload:
                    async for db in get_db():
                        service = PickupService(db)
                        lat_val = round(Decimal(str(payload["latitude"])), 7)
                        lng_val = round(Decimal(str(payload["longitude"])), 7)
                        gps_payload = GPSUpdatePayload(
                            truck_lat=lat_val,
                            truck_lng=lng_val
                        )
                        await service.update_tracking_location(pickup_id, user_id, gps_payload)
            except Exception as e:
                logger.error("Error processing tracking frame", error=str(e))
                await websocket.send_json({
                    "event": "error",
                    "message": "Invalid tracking update payload structure."
                })
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, room)
    except Exception as e:
        ws_manager.disconnect(websocket, room)
        logger.error("WebSocket connection terminated with exception error", error=str(e))


@router.websocket("/ws/pickups/{pickup_id}")
async def pickup_ws_endpoint(websocket: WebSocket, pickup_id: int):
    """
    Alias route for /ws/pickups/{pickup_id} to maintain backward compatibility.
    """
    await tracking_ws_endpoint(websocket, pickup_id)

# ==========================================
# 2. Chat Channel Endpoint
# ==========================================
@router.websocket("/ws/chat/{pickup_id}")
async def chat_ws_endpoint(websocket: WebSocket, pickup_id: int):
    """
    Real-time WS chat endpoint.
    Handles message loops, validations, database persistence, and broadcasts.
    """
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Auth token missing.")
        return

    try:
        user_id = _get_user_id_from_token(token)
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Invalid credentials.")
        return

    room = f"chat_{pickup_id}"
    
    # Assert connection authorization before accepting
    async for db in get_db():
        service = ChatService(db)
        try:
            # Check permissions (raises exception if user is not participant)
            await service._assert_participant_and_get_receiver(pickup_id, user_id)
        except Exception:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Participant unauthorized.")
            return

    await chat_ws_manager.connect(websocket, room)

    try:
        while True:
            data = await websocket.receive_text()
            try:
                payload = json.loads(data)
                if "message" in payload:
                    async for db in get_db():
                        chat_service = ChatService(db)
                        message_payload = ChatMessageSend(message=payload["message"])
                        await chat_service.send_chat_message(pickup_id, user_id, message_payload)
            except Exception as e:
                logger.error("Error processing chat message loop frame", error=str(e))
                await websocket.send_json({
                    "event": "error",
                    "message": "Failed to parse message text."
                })
    except WebSocketDisconnect:
        chat_ws_manager.disconnect(websocket, room)
    except Exception as e:
        chat_ws_manager.disconnect(websocket, room)
        logger.error("WebSocket chat loop failed with error", error=str(e))

# ==========================================
# 3. Notification Delivery Endpoint
# ==========================================
@router.websocket("/ws/notifications")
async def notifications_ws_endpoint(websocket: WebSocket):
    """
    Real-time WS notifications delivery endpoint.
    """
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Auth token missing.")
        return

    try:
        user_id = _get_user_id_from_token(token)
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Invalid credentials.")
        return

    room = f"notifications_{user_id}"
    await ws_manager.connect(websocket, room)

    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, room)
    except Exception as e:
        ws_manager.disconnect(websocket, room)
        logger.error("WebSocket notifications loop failed with error", error=str(e))

# ==========================================
# 4. User Presence Endpoint (Future Stub)
# ==========================================
@router.websocket("/ws/presence")
async def presence_ws_endpoint(websocket: WebSocket):
    """
    Real-time user online/offline presence tracking stub.
    """
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Auth token missing.")
        return

    try:
        user_id = _get_user_id_from_token(token)
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Invalid credentials.")
        return

    room = f"presence_{user_id}"
    await ws_manager.connect(websocket, room)

    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, room)
    except Exception as e:
        ws_manager.disconnect(websocket, room)
        logger.error("WebSocket presence loop failed with error", error=str(e))

# ==========================================
# 5. Admin Monitoring Endpoint (Future Stub)
# ==========================================
@router.websocket("/ws/admin")
async def admin_ws_endpoint(websocket: WebSocket):
    """
    Real-time platform monitoring gateway stub.
    """
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Auth token missing.")
        return

    try:
        user_id = _get_user_id_from_token(token)
    except Exception:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Invalid credentials.")
        return

    # Enforce admin credentials check
    async for db in get_db():
        from app.repositories.user_repository import UserRepository
        user_repo = UserRepository(db)
        user = await user_repo.get_user_by_id(user_id)
        if not user or user.role != "admin":
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Admin privileges required.")
            return

    room = "admin_monitoring"
    await ws_manager.connect(websocket, room)

    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, room)
    except Exception as e:
        ws_manager.disconnect(websocket, room)
        logger.error("WebSocket admin loop failed with error", error=str(e))
