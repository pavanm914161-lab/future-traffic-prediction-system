export interface RouteLike {
  route_id?: string;
  route_name?: string;
  coordinates?: number[][]; // GeoJSON [lon, lat]
  distance_km?: number;
  predicted_duration_minutes?: number;
  congestion_level?: string;
  congestion_percentage?: number;
  congestion_color?: string;
  is_recommended?: boolean;
}

function isValidCoordPair(coord: unknown): coord is [number, number] {
  return (
    Array.isArray(coord) &&
    coord.length >= 2 &&
    typeof coord[0] === 'number' &&
    typeof coord[1] === 'number' &&
    Number.isFinite(coord[0]) &&
    Number.isFinite(coord[1])
  );
}

/**
 * Builds an official Google Maps Directions URL (no API key required).
 * Uses GeoJSON [lon, lat] -> Google Maps "lat,lon" conversion.
 * Includes an intermediate waypoint for alternative routes so Google Maps
 * respects the chosen bypass/corridor instead of defaulting to the primary highway.
 */
export function buildGoogleMapsDirectionsUrl(
  route?: RouteLike | null,
  fallbackOrigin?: string,
  fallbackDestination?: string,
  startNavigation = true
): string {
  const params = new URLSearchParams();
  params.set('api', '1');
  params.set('travelmode', 'driving');

  const coords = (route?.coordinates || []).filter(isValidCoordPair);
  if (coords.length >= 2) {
    const start = coords[0];
    const end = coords[coords.length - 1];
    params.set('origin', `${start[1].toFixed(6)},${start[0].toFixed(6)}`);
    params.set('destination', `${end[1].toFixed(6)},${end[0].toFixed(6)}`);

    // For alternative routes, pass a midpoint waypoint to preserve corridor geometry
    if (coords.length >= 12 && route && !route.is_recommended && route.route_id !== 'route_1') {
      const midIdx = Math.floor(coords.length * 0.45);
      const mid = coords[midIdx];
      if (isValidCoordPair(mid)) {
        params.set('waypoints', `${mid[1].toFixed(6)},${mid[0].toFixed(6)}`);
      }
    }
  } else {
    if (fallbackOrigin?.trim()) params.set('origin', fallbackOrigin.trim());
    if (fallbackDestination?.trim()) params.set('destination', fallbackDestination.trim());
  }

  if (startNavigation) {
    params.set('dir_action', 'navigate');
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Builds an official Google Maps location search URL for a single coordinate pair.
 */
export function buildGoogleMapsLocationUrl(lat: number, lon: number): string {
  const params = new URLSearchParams({
    api: '1',
    query: `${lat.toFixed(6)},${lon.toFixed(6)}`
  });
  return `https://www.google.com/maps/search/?${params.toString()}`;
}
