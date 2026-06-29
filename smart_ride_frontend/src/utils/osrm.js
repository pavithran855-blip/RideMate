const OSRM_BASE = "https://router.project-osrm.org/route/v1/driving";

export async function fetchRoute(pickup, drop) {
  if (!pickup || !drop) return null;

  const url =
    `${OSRM_BASE}/${pickup.lng},${pickup.lat};${drop.lng},${drop.lat}` +
    "?overview=full&geometries=geojson";

  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.code !== "Ok" || !data.routes?.length) return null;

    const coords = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    return { coords, distanceKm: data.routes[0].distance / 1000 };
  } catch {
    return { coords: [[pickup.lat, pickup.lng], [drop.lat, drop.lng]], distanceKm: null };
  }
}

export function pointAlongRoute(coords, fraction) {
  if (!coords?.length) return null;
  if (coords.length === 1) return coords[0];

  const idx = Math.min(
    Math.floor(fraction * (coords.length - 1)),
    coords.length - 2
  );
  const t = fraction * (coords.length - 1) - idx;
  const [lat1, lng1] = coords[idx];
  const [lat2, lng2] = coords[idx + 1];
  return [lat1 + (lat2 - lat1) * t, lng1 + (lng2 - lng1) * t];
}
