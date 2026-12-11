import json
import math

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.logger import logger
from app.core.middleware import redis_client


class MapsService:
    CACHE_TTL_SECONDS = 7 * 24 * 60 * 60  # 7 Days Cache Retention
    OSM_HEADERS = {"User-Agent": "ReCircle-Backend/1.0 (+https://openstreetmap.org)"}

    @staticmethod
    def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates mathematical great-circle distance between two coordinates in kilometers.
        Serves as a fast local distance calculator without paid external APIs.
        """
        r = 6371.0  # Earth radius in kilometers
        d_lat = math.radians(lat2 - lat1)
        d_lon = math.radians(lon2 - lon1)
        
        a = (
            math.sin(d_lat / 2) ** 2 +
            math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lon / 2) ** 2
        )
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return round(r * c, 2)

    async def geocode_address(self, address: str) -> dict[str, float] | None:
        """
        Geocodes a text address to latitude and longitude using free OpenStreetMap Nominatim.
        Caches results in Redis to avoid redundant network lookups.
        """
        cache_key = f"geocode:{address.strip().lower().replace(' ', '_')}"
        
        # 1. Read Redis Cache
        try:
            cached_val = await redis_client.get(cache_key)
            if cached_val:
                logger.info("Geocode cache hit", address=address)
                return json.loads(cached_val)
        except Exception as e:
            logger.warning("Geocode cache read error", error=str(e))

        # 2. Call free OpenStreetMap Nominatim Geocoding Endpoint
        url = "https://nominatim.openstreetmap.org/search"
        params = {"q": address, "format": "json", "limit": 1}
        
        try:
            async with httpx.AsyncClient(timeout=8.0, headers=self.OSM_HEADERS) as client:
                response = await client.get(url, params=params)
                if response.status_code != 200:
                    logger.warning("Nominatim geocode failed", status_code=response.status_code)
                    return None
                
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    result = {"latitude": float(data[0]["lat"]), "longitude": float(data[0]["lon"])}
                    try:
                        await redis_client.setex(cache_key, self.CACHE_TTL_SECONDS, json.dumps(result))
                    except Exception:
                        pass
                    return result
        except Exception as e:
            logger.warning("Failed to geocode address via Nominatim", address=address, error=str(e))
        
        return None

    async def reverse_geocode(self, lat: float, lng: float) -> str | None:
        """Reverse geocodes coordinates to a readable physical address via OpenStreetMap Nominatim."""
        cache_key = f"revgeocode:{lat:.6f}:{lng:.6f}"
        
        try:
            cached_val = await redis_client.get(cache_key)
            if cached_val:
                return str(cached_val)
        except Exception as e:
            logger.warning("Reverse geocode cache read error", error=str(e))

        url = "https://nominatim.openstreetmap.org/reverse"
        params = {"lat": lat, "lon": lng, "format": "json"}

        try:
            async with httpx.AsyncClient(timeout=8.0, headers=self.OSM_HEADERS) as client:
                response = await client.get(url, params=params)
                if response.status_code == 200:
                    data = response.json()
                    address = data.get("display_name")
                    if address:
                        try:
                            await redis_client.setex(cache_key, self.CACHE_TTL_SECONDS, str(address))
                        except Exception:
                            pass
                        return str(address)
        except Exception as e:
            logger.warning("Nominatim reverse geocoding failure", lat=lat, lng=lng, error=str(e))

        return None

    @retry(stop=stop_after_attempt(2), wait=wait_exponential(multiplier=1, min=1, max=4), reraise=False)
    async def get_driving_distance_km(self, lat1: float, lng1: float, lat2: float, lng2: float) -> float:
        """
        Calculates driving distance in kilometers using free OpenStreetMap OSRM routing,
        cached in Redis, falling back to Haversine distance on failure.
        """
        key1 = f"{lat1:.5f},{lng1:.5f}"
        key2 = f"{lat2:.5f},{lng2:.5f}"
        cache_key = f"distance:{key1}:{key2}"

        try:
            cached_val = await redis_client.get(cache_key)
            if cached_val is not None:
                return float(cached_val)
        except Exception as e:
            logger.warning("Distance cache read error", error=str(e))

        url = f"https://router.project-osrm.org/route/v1/driving/{lng1:.6f},{lat1:.6f};{lng2:.6f},{lat2:.6f}"
        params = {"overview": "false"}

        try:
            async with httpx.AsyncClient(timeout=5.0, headers=self.OSM_HEADERS) as client:
                response = await client.get(url, params=params)
                if response.status_code == 200:
                    data = response.json()
                    if data.get("code") == "Ok" and data.get("routes"):
                        meters = data["routes"][0]["distance"]
                        km = round(meters / 1000.0, 2)
                        try:
                            await redis_client.setex(cache_key, self.CACHE_TTL_SECONDS, str(km))
                        except Exception:
                            pass
                        return km
        except Exception as e:
            logger.warning("OSRM distance query failed. Invoking Haversine fallback.", error=str(e))

        return self.haversine_distance(lat1, lng1, lat2, lng2)

# Global service instance
maps_service = MapsService()
