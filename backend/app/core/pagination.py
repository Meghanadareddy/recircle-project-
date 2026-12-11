import math
from typing import Any, Sequence, TypeVar

from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

T = TypeVar("T")

class PaginationMetadata(BaseModel):
    total: int
    page: int
    page_size: int
    total_pages: int
    next_page: int | None = None
    previous_page: int | None = None

class PaginatedResponse[T](BaseModel):
    items: Sequence[T]
    pagination: PaginationMetadata

async def paginate(
    db: AsyncSession,
    query: Any,
    limit: int = 10,
    offset: int = 0
) -> dict[str, Any]:
    """
    Asynchronously executes total count queries and retrieves paginated results from a database query.
    Generates structured pagination metadata suitable for enterprise APIs.
    """
    # 1. Calculate count of total records (ignores offset/limit)
    count_query = select(func.count()).select_from(query.subquery())
    count_result = await db.execute(count_query)
    total = count_result.scalar_one_or_none() or 0

    # 2. Retrieve pagination records
    paginated_query = query.offset(offset).limit(limit)
    result = await db.execute(paginated_query)
    items = result.scalars().all()

    # 3. Calculate page boundaries
    page = (offset // limit) + 1 if limit > 0 else 1
    total_pages = math.ceil(total / limit) if limit > 0 else 1

    next_page = page + 1 if page < total_pages else None
    previous_page = page - 1 if page > 1 else None

    return {
        "items": items,
        "pagination": {
            "total": total,
            "page": page,
            "page_size": limit,
            "total_pages": total_pages,
            "next_page": next_page,
            "previous_page": previous_page
        }
    }
