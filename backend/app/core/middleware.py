import time
import uuid

import structlog
from fastapi import Request, Response, status
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings
from app.core.logger import logger
from app.core.session import redis_client

DOCS_CONTENT_SECURITY_POLICY = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
    "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
    "img-src 'self' data: https://fastapi.tiangolo.com; "
    "font-src 'self' data: https://cdn.jsdelivr.net https://fonts.gstatic.com; "
    "connect-src 'self'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "frame-ancestors 'none'"
)


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """
    Middleware generating request ID tracing telemetry and logging request metadata 
    (method, path, processing time, status codes) as structured JSON logs.
    """
    async def dispatch(self, request: Request, call_next) -> Response:
        # Generate or capture Request ID
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        
        # Store request ID in structlog context vars for trace mapping
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(request_id=request_id)
        
        start_time = time.perf_counter()
        
        # Execute request downstream
        try:
            response = await call_next(request)
        except Exception as e:
            # Handle unhandled exceptions during execution
            process_time = time.perf_counter() - start_time
            logger.error(
                "Request failed",
                method=request.method,
                path=request.url.path,
                process_time_ms=round(process_time * 1000, 2),
                error=str(e)
            )
            raise e

        process_time = time.perf_counter() - start_time
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Process-Time-MS"] = str(round(process_time * 1000, 2))

        # Log completion
        logger.info(
            "Request processed",
            method=request.method,
            path=request.url.path,
            status_code=response.status_code,
            client_ip=request.client.host if request.client else "unknown",
            process_time_ms=round(process_time * 1000, 2)
        )
        return response

class DistributedRateLimitingMiddleware(BaseHTTPMiddleware):
    """
    Performance-optimized rate limiting middleware utilizing Redis.
    Uses a fixed-window counter key matching client IPs or user tokens.
    """
    async def dispatch(self, request: Request, call_next) -> Response:
        # Exclude docs and health checks from rate limiting
        if request.url.path in ["/docs", "/redoc", "/openapi.json", "/health"]:
            return await call_next(request)
            
        client_ip = request.client.host if request.client else "unknown"
        
        # Define key based on client identity (could expand to auth tokens)
        redis_key = f"ratelimit:{client_ip}"
        
        try:
            # Atomic increment
            requests_count = await redis_client.incr(redis_key)
            if requests_count == 1:
                # Set TTL window on first request
                await redis_client.expire(redis_key, settings.RATE_LIMIT_WINDOW_SECONDS)
                
            if requests_count > settings.RATE_LIMIT_REQUESTS:
                logger.warning(
                    "Rate limit exceeded", 
                    client_ip=client_ip, 
                    request_count=requests_count,
                    path=request.url.path
                )
                return Response(
                    content='{"success": false, "error": {"code": "RATE_LIMIT_EXCEEDED", "message": "Too many requests. Please try again later.", "details": null}}',
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    media_type="application/json"
                )
        except Exception as e:
            # Fallback gracefully if Redis server is down, logging the error
            logger.error("Rate limiter Redis failure", error=str(e))

        return await call_next(request)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """
    Middleware setting industry standard security headers to harden the platform:
    - X-Frame-Options: DENY (clickjacking protection)
    - X-Content-Type-Options: nosniff (content sniffing mitigation)
    - X-XSS-Protection: 1; mode=block
    - Strict-Transport-Security: max-age=31536000; includeSubDomains (enforces HTTPS)
    """
    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        if request.url.path in {"/docs", "/redoc"}:
            response.headers["Content-Security-Policy"] = DOCS_CONTENT_SECURITY_POLICY
        else:
            response.headers["Content-Security-Policy"] = "default-src 'self'"
        return response

