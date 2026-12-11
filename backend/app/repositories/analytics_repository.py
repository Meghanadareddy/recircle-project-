from datetime import datetime, timedelta
from decimal import Decimal

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.factory import Factory
from app.models.pickup_request import PickupRequest
from app.models.user import User
from app.models.waste_category import WasteCategory
from app.models.waste_listing import WasteListing


class AnalyticsRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_kpis(self) -> dict:
        """Runs optimized aggregations queries mapping platform KPIs totals."""
                # 1. Users KPIs
        users_count_query = select(
            func.count(User.id),
            func.sum(func.coalesce(User.is_active, 0)),
            func.sum(func.coalesce(User.is_verified, 0))
        ).where(User.deleted_at.is_(None))
        res_users = await self.db.execute(users_count_query)
        total_users, active_users, verified_users = res_users.tuples().one()

        # 2. Factories KPIs
        factories_count_query = select(
            func.count(Factory.id),
            func.sum(func.coalesce(Factory.is_verified, 0))
        ).where(Factory.deleted_at.is_(None))
        res_factories = await self.db.execute(factories_count_query)
        total_factories, verified_factories = res_factories.tuples().one()

        # 3. Waste Listings KPIs
        listings_count_query = select(
            func.count(WasteListing.id),
            func.sum(func.coalesce(WasteListing.reward_points_earned, 0))
        ).where(WasteListing.deleted_at.is_(None))
        res_listings = await self.db.execute(listings_count_query)
        total_listings, total_points = res_listings.tuples().one()

        # 4. Pickup Requests KPIs
        pickup_count_query = select(
            func.count(PickupRequest.id),
            func.sum(func.coalesce(PickupRequest.actual_weight_kg, 0.00))
        ).where(PickupRequest.status == "completed")
        res_pickups = await self.db.execute(pickup_count_query)
        completed_pickups, verified_weight = res_pickups.tuples().one()

        # 5. Financial KPIs
        financial_query = select(
            func.sum(func.coalesce(User.wallet_balance, 0.00))
        ).where(User.deleted_at.is_(None))
        res_financial = await self.db.execute(financial_query)
        total_wallet_balance = res_financial.scalar() or Decimal("0.00")

        return {
            "users": {
                "total": total_users or 0,
                "active": int(active_users or 0),
                "verified": int(verified_users or 0)
            },
            "factories": {
                "total": total_factories or 0,
                "verified": int(verified_factories or 0)
            },
            "waste": {
                "total_listings": total_listings or 0,
                "total_points_distributed": int(total_points or 0),
                "total_weight_recycled_kg": float(verified_weight or 0.00)
            },
            "pickups": {
                "completed_count": completed_pickups or 0
            },
            "finances": {
                "total_wallet_payouts_balance": float(total_wallet_balance)
            }
        }

    async def get_collection_trends(self, days: int = 30) -> list[dict]:
        """Calculates waste collection weight volumes grouped by day."""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        # Cast to DATE inside SQL query for aggregation
        query = (
            select(
                func.date(PickupRequest.created_at).label("day"),
                func.sum(PickupRequest.actual_weight_kg).label("weight")
            )
            .where(
                and_(
                    PickupRequest.status == "completed",
                    PickupRequest.created_at >= cutoff_date
                )
            )
            .group_by(func.date(PickupRequest.created_at))
            .order_by(func.date(PickupRequest.created_at).asc())
        )
        
        result = await self.db.execute(query)
        rows = result.all()
        return [
            {
                "date": str(row.day),
                "weight_kg": float(row.weight or Decimal("0.00"))
            } for row in rows
        ]

    async def get_category_distribution(self) -> list[dict]:
        """Aggregates recycling categories metrics distributions."""
        query = (
            select(
                WasteCategory.name.label("category"),
                func.count(WasteListing.id).label("listings_count")
            )
            .join(WasteListing, WasteListing.category_id == WasteCategory.id)
            .where(WasteListing.deleted_at.is_(None))
            .group_by(WasteCategory.name)
        )
        
        result = await self.db.execute(query)
        rows = result.all()
        return [
            {
                "category": row.category,
                "listings_count": row.listings_count
            } for row in rows
        ]
