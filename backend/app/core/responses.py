from typing import Any

from fastapi import status
from fastapi.encoders import jsonable_encoder
from fastapi.responses import JSONResponse


def success_response(
    data: Any = None, 
    message: str = "Operation completed successfully.", 
    status_code: int = status.HTTP_200_OK
) -> JSONResponse:
    """Standard success API response builder."""
    encoded_data = jsonable_encoder(data) if data is not None else {}
    return JSONResponse(
        status_code=status_code,
        content={
            "success": True,
            "message": message,
            "data": encoded_data
        }
    )

def error_response(
    code: str, 
    message: str, 
    details: Any = None, 
    status_code: int = status.HTTP_400_BAD_REQUEST
) -> JSONResponse:
    """Standard error API response builder."""
    encoded_details = jsonable_encoder(details) if details is not None else None
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error": {
                "code": code,
                "message": message,
                "details": encoded_details
            }
        }
    )

def paginated_response(
    data: list[Any], 
    total: int, 
    limit: int, 
    offset: int, 
    message: str = "Data retrieved successfully.",
    status_code: int = status.HTTP_200_OK
) -> JSONResponse:
    """Standardized API response builder for paginated query sets."""
    encoded_data = jsonable_encoder(data) if data is not None else []
    return JSONResponse(
        status_code=status_code,
        content={
            "success": True,
            "message": message,
            "data": encoded_data,
            "pagination": {
                "total": total,
                "limit": limit,
                "offset": offset
            }
        }
    )
