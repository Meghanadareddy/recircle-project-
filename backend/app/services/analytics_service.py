from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import PermissionDeniedException
from app.models.user import User
from app.repositories.analytics_repository import AnalyticsRepository


class AnalyticsService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.repository = AnalyticsRepository(db)

    def _assert_admin(self, user: User) -> None:
        """Enforces administrative verification constraints."""
        if user.role != "admin":
            raise PermissionDeniedException(message="Unauthorized access. Administrator role is required.")

    async def get_kpi_dashboard(self, admin: User) -> dict:
        """Assembles admin KPI overview reports."""
        self._assert_admin(admin)
        return await self.repository.get_kpis()

    async def get_platform_reports(self, admin: User, days: int = 30) -> dict:
        """Generates statistical collections and categories distribution aggregates."""
        self._assert_admin(admin)
        trends = await self.repository.get_collection_trends(days)
        categories = await self.repository.get_category_distribution()
        return {
            "waste_collection_trends": trends,
            "category_distribution": categories
        }
