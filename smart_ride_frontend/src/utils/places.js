export const CHENNAI_CENTER = { lat: 13.0827, lng: 80.2707 };

const FALLBACK_COORDS = {
  Porur: { lat: 13.0358, lng: 80.2020 },
  Poonamallee: { lat: 13.0489, lng: 80.0949 },
  Pallavaram: { lat: 12.9675, lng: 80.1491 },
  Perambur: { lat: 13.1139, lng: 80.2270 },
  "Parrys Corner": { lat: 13.0880, lng: 80.2831 },
  "T Nagar": { lat: 13.0418, lng: 80.2341 },
  Tambaram: { lat: 12.9249, lng: 80.1000 },
  Thiruvanmiyur: { lat: 12.9860, lng: 80.2584 },
  Velachery: { lat: 12.9815, lng: 80.2180 },
  Vadapalani: { lat: 13.0507, lng: 80.2120 },
  Guindy: { lat: 13.0067, lng: 80.2206 },
  "Anna Nagar": { lat: 13.0850, lng: 80.2101 },
  Adyar: { lat: 13.0012, lng: 80.2565 },
  Ambattur: { lat: 13.0982, lng: 80.1614 },
  Chromepet: { lat: 12.9516, lng: 80.1462 },
  Kodambakkam: { lat: 13.0519, lng: 80.2244 },
  Mylapore: { lat: 13.0339, lng: 80.2619 },
  Nungambakkam: { lat: 13.0609, lng: 80.2425 },
  Saidapet: { lat: 13.0207, lng: 80.2240 },
  Egmore: { lat: 13.0732, lng: 80.2609 },
  Salem: { lat: 11.6643, lng: 78.1460 },
};

export function normalizePlaces(rawPlaces) {
  return (rawPlaces || []).map((p) => {
    if (typeof p === "string") {
      const coords = FALLBACK_COORDS[p];
      return coords ? { name: p, ...coords } : null;
    }
    if (p.lat != null && p.lng != null) return p;
    const coords = FALLBACK_COORDS[p.name];
    return coords ? { ...p, ...coords } : null;
  }).filter(Boolean);
}

export function getPlaceCoord(places, name) {
  const place = places.find((p) => p.name === name);
  return place ? { lat: place.lat, lng: place.lng } : null;
}

export function findNearestPlace(places, lat, lng) {
  if (!places.length) return null;

  let nearest = places[0];
  let minDist = Infinity;

  for (const place of places) {
    const d = haversineKm(lat, lng, place.lat, place.lng);
    if (d < minDist) {
      minDist = d;
      nearest = place;
    }
  }
  return nearest;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
