export interface WastePickupItem {
  name: string;
  weight: string;
  category: string;
}

export interface OsrmRouteData {
  coordinates: [number, number][];
  duration: number;
  distance: number;
}

/**
 * Utility function to build OSRM driving route API URL for live logistics navigation.
 */
export function buildRouteUrl(
  from: { lng: number; lat: number },
  to: { lng: number; lat: number }
) {
  return `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
}

/**
 * Route line styling for WebGL MapLibre layer.
 */
export const routeStyle = {
  progress: { color: "#10b981", width: 6, opacity: 0.95 },
  remaining: {
    width: 5.2,
    opacity: 0.5,
    color: { light: "#6b7280", dark: "#9ca3af" },
  },
} as const;
