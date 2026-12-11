import L from 'leaflet';

export const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export interface OsmSearchResult {
  display_name: string;
  lat: number;
  lng: number;
  address?: {
    road?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    state?: string;
    country?: string;
    postcode?: string;
  };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getExternalOsmDirectionsUrl(
  destLat: number,
  destLng: number,
  originLat?: number,
  originLng?: number
): string {
  if (
    originLat != null &&
    originLng != null &&
    Number.isFinite(originLat) &&
    Number.isFinite(originLng)
  ) {
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${originLat.toFixed(6)}%2C${originLng.toFixed(6)}%3B${destLat.toFixed(6)}%2C${destLng.toFixed(6)}`;
  }
  return `https://www.openstreetmap.org/?mlat=${destLat.toFixed(6)}&mlon=${destLng.toFixed(6)}#map=16/${destLat.toFixed(6)}/${destLng.toFixed(6)}`;
}

export function createLeafletMarkerIcon(
  type: 'driver' | 'factory' | 'user',
  heading = 0
): L.DivIcon {
  if (type === 'driver') {
    return L.divIcon({
      className: 'recircle-leaflet-marker',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -18],
      html: `
        <div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
          <div style="position:absolute;width:36px;height:36px;border-radius:50%;border:1.5px solid #10b981;opacity:0.45;animation:markerPulse 2s ease-out infinite;"></div>
          <div style="width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(16,185,129,0.45);border:2px solid #fff;background:linear-gradient(135deg,#10b981,#059669);transform:rotate(${heading}deg);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="2"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
        </div>
      `,
    });
  }

  if (type === 'factory') {
    return L.divIcon({
      className: 'recircle-leaflet-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -16],
      html: `
        <div style="width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(244,63,94,0.38);border:2px solid #fff;background:linear-gradient(135deg,#f43f5e,#e11d48);">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>
          </svg>
        </div>
      `,
    });
  }

  return L.divIcon({
    className: 'recircle-leaflet-marker',
    iconSize: [30, 34],
    iconAnchor: [15, 32],
    popupAnchor: [0, -28],
    html: `
      <div style="width:28px;height:28px;border-radius:50% 50% 50% 0;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(59,130,246,0.4);border:2px solid #fff;background:linear-gradient(135deg,#3b82f6,#1d4ed8);transform:rotate(-45deg);">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(45deg);">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
    `,
  });
}

export async function searchOsmLocations(query: string, limit = 5): Promise<OsmSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  try {
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(trimmed)}&addressdetails=1&limit=${limit}`;
    const res = await fetch(nominatimUrl, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as Array<{
        display_name: string;
        lat: string;
        lon: string;
        address?: OsmSearchResult['address'];
      }>;
      if (Array.isArray(data) && data.length > 0) {
        return data.map((item) => ({
          display_name: item.display_name,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          address: item.address,
        }));
      }
    }
  } catch {
    // Fall back to Photon Komoot API below
  }

  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=${limit}`;
    const fallbackRes = await fetch(photonUrl);
    if (fallbackRes.ok) {
      const fallbackData = (await fallbackRes.json()) as {
        features?: Array<{
          geometry?: { coordinates?: [number, number] };
          properties?: {
            name?: string;
            street?: string;
            city?: string;
            state?: string;
            country?: string;
            postcode?: string;
          };
        }>;
      };
      return (fallbackData.features || []).map((feat) => {
        const props = feat.properties || {};
        const coords = feat.geometry?.coordinates || [0, 0];
        const parts = [props.name, props.street, props.city, props.state, props.country].filter(Boolean);
        return {
          display_name: parts.join(', ') || `${coords[1].toFixed(4)}, ${coords[0].toFixed(4)}`,
          lat: coords[1],
          lng: coords[0],
          address: {
            road: props.street,
            city: props.city,
            state: props.state,
            postcode: props.postcode,
          },
        };
      });
    }
  } catch {
    // Ignore network fallback failures
  }

  return [];
}
