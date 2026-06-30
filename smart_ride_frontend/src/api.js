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
  // User APIs
  register: (body) =>
    apiRequest("/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body) =>
    apiRequest("/login", { method: "POST", body: JSON.stringify(body) }),

  forgotPassword: (email) =>
    apiRequest(`/forgot-password?email=${encodeURIComponent(email)}`, { method: "POST" }),

  verifyOtp: (email, otp) =>
    apiRequest(`/verify-otp?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`, { method: "POST" }),

  // Driver APIs
  driverRegister: (body) =>
    apiRequest("/driver/register", { method: "POST", body: JSON.stringify(body) }),

  driverLogin: (body) =>
    apiRequest("/driver/login", { method: "POST", body: JSON.stringify(body) }),

  getDriverMe: () => apiRequest("/driver/me"),

  updateDriverAvailability: (is_online) =>
    apiRequest("/driver/availability", {
      method: "PATCH",
      body: JSON.stringify({ is_online }),
    }),

  updateDriverLocation: (lat, lng) =>
    apiRequest("/driver/location", {
      method: "PATCH",
      body: JSON.stringify({ lat, lng }),
    }),

  getDriverRides: () => apiRequest("/driver/rides"),

  acceptRide: (rideId) =>
    apiRequest(`/driver/rides/${rideId}/accept`, { method: "POST" }),

  rejectRide: (rideId) =>
    apiRequest(`/driver/rides/${rideId}/reject`, { method: "POST" }),

  completeRide: (rideId) =>
    apiRequest(`/driver/rides/${rideId}/complete`, { method: "POST" }),

  // Common APIs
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
