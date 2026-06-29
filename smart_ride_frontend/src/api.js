const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

function getToken() {
  return localStorage.getItem("token");
}

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((d) => d.msg).join(", ")
          : "Request failed"
    );
  }

  return data;
}

export const api = {
  register: (body) =>
    apiRequest("/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body) =>
    apiRequest("/login", { method: "POST", body: JSON.stringify(body) }),

  getPlaces: (q = "") =>
    apiRequest(`/places?q=${encodeURIComponent(q)}`),

  estimateFare: (pickup, drop) =>
    apiRequest("/rides/estimate", {
      method: "POST",
      body: JSON.stringify({ pickup, drop }),
    }),

  bookRide: (pickup, drop, ride_type) =>
    apiRequest("/rides/book", {
      method: "POST",
      body: JSON.stringify({ pickup, drop, ride_type }),
    }),

  getRide: (rideId) => apiRequest(`/rides/${rideId}`),

  cancelRide: (rideId) =>
    apiRequest(`/rides/${rideId}/cancel`, { method: "POST" }),

  getRideHistory: () => apiRequest("/rides"),
};

export { API_BASE };
