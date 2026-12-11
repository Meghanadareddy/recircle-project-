import json
import uuid
from datetime import UTC, datetime
from typing import Any

from redis.asyncio import Redis

from app.core.config import settings

# Initialize async Redis client pool for session governance
redis_client: Redis = Redis.from_url(settings.REDIS_URL, decode_responses=True)

class SessionManager:
    @staticmethod
    async def create_session(
        user_id: int, 
        ip_address: str, 
        user_agent: str, 
        expires_days: int = 7
    ) -> str:
        """
        Creates a new active login session in Redis and logs it.
        Returns a unique session ID.
        """
        session_id = str(uuid.uuid4())
        redis_key = f"session:{user_id}:{session_id}"
        
        session_data = {
            "session_id": session_id,
            "user_id": user_id,
            "ip_address": ip_address,
            "user_agent": user_agent,
            "created_at": datetime.now(UTC).isoformat(),
            "expires_at": (datetime.now(UTC).timestamp() + (expires_days * 86400))
        }
        
        # Save to Redis with TTL matching refresh token expiry
        await redis_client.set(
            redis_key, 
            json.dumps(session_data), 
            ex=expires_days * 86400
        )
        return session_id

    @staticmethod
    async def is_session_valid(user_id: int, session_id: str) -> bool:
        """Verifies if the target session ID exists and is active in Redis."""
        redis_key = f"session:{user_id}:{session_id}"
        return await redis_client.exists(redis_key) > 0

    @staticmethod
    async def get_active_sessions(user_id: int) -> list[dict[str, Any]]:
        """Retrieves all active login sessions for a user ID."""
        pattern = f"session:{user_id}:*"
        keys = await redis_client.keys(pattern)
        
        sessions = []
        for key in keys:
            data = await redis_client.get(key)
            if data:
                sessions.append(json.loads(data))
        
        # Sort newest first
        sessions.sort(key=lambda s: s.get("created_at", ""), reverse=True)
        return sessions

    @staticmethod
    async def revoke_session(user_id: int, session_id: str) -> bool:
        """Revokes a specific login session."""
        redis_key = f"session:{user_id}:{session_id}"
        deleted = await redis_client.delete(redis_key)
        return deleted > 0

    @staticmethod
    async def revoke_all_sessions(user_id: int) -> int:
        """Revokes all active sessions for a user ID (logout-all / password changed)."""
        pattern = f"session:{user_id}:*"
        keys = await redis_client.keys(pattern)
        if keys:
            return await redis_client.delete(*keys)
        return 0

    @staticmethod
    async def add_login_attempt(
        user_id: int, 
        ip_address: str, 
        user_agent: str, 
        status: str = "success"
    ) -> None:
        """Logs a login attempt history log in Redis (keeps last 20 entries)."""
        history_key = f"login_history:{user_id}"
        log_entry = {
            "ip_address": ip_address,
            "user_agent": user_agent,
            "timestamp": datetime.now(UTC).isoformat(),
            "status": status
        }
        await redis_client.lpush(history_key, json.dumps(log_entry))
        await redis_client.ltrim(history_key, 0, 19) # Limit to 20 logs

    @staticmethod
    async def get_login_history(user_id: int) -> list[dict[str, Any]]:
        """Retrieves recent login history entries for a user ID."""
        history_key = f"login_history:{user_id}"
        logs = await redis_client.lrange(history_key, 0, -1)
        return [json.loads(log) for log in logs]
