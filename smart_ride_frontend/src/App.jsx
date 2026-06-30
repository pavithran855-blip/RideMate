import { useState, useEffect, useMemo } from "react";
import { api } from "./api";
import RideMap from "./components/RideMap";
import DriverLogin from "./components/DriverLogin";
import DriverRegister from "./components/DriverRegister";
import DriverDashboard from "./components/DriverDashboard";
import { getPlaceCoord, findNearestPlace, normalizePlaces } from "./utils/places";
import "./App.css";

const RIDE_META = {
  Bike: { icon: "🏍", bg: "bike" },
  Auto: { icon: "🛺", bg: "auto" },
  Cab: { icon: "🚗", bg: "cab" },
  Ambulance: { icon: "🚑", bg: "ambulance" },
};

const RIDE_TYPES = [
  { id: "bike", name: "Bike", icon: "🏍", eta: "5 min", price: "₹30/km", bg: "bike" },
  { id: "auto", name: "Auto", icon: "🛺", eta: "3 min", price: "₹35/km", bg: "auto" },
  { id: "cab", name: "Cab", icon: "🚗", eta: "2 min", price: "₹45/km", bg: "cab" },
  { id: "ambulance", name: "Ambulance", icon: "🚑", eta: "Emergency", price: "No fare", bg: "ambulance" },
];

function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState("user"); // 'user' or 'driver'

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const storedType = localStorage.getItem("userType") || "user";
    if (stored) {
      setUser(JSON.parse(stored));
      setUserType(storedType);
      setPage(storedType === "driver" ? "driver-dashboard" : "dashboard");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userType");
    setUser(null);
    setUserType("user");
    setPage("home");
  };

  const isLoggedIn = !!user;
  const isDriver = userType === "driver";
  const hideNavAuth = ["login", "register", "driver-login", "driver-register", "forgot-password"].includes(page);

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo" onClick={() => setPage(isLoggedIn ? (isDriver ? "driver-dashboard" : "dashboard") : "home")} style={{ cursor: "pointer" }}>
          <div className="logo-icon">🛵</div>
          RideMate {isDriver && <span className="driver-badge">Driver</span>}
        </div>

        <div className="nav-buttons">
          {isLoggedIn ? (
            <div className="nav-user">
              <span className="user-name">{user?.name}</span>
              <div className="user-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
            </div>
          ) : (
            !hideNavAuth && (
              <>
                <button className="login-btn" onClick={() => setPage("login")}>
                  Login
                </button>
                <button className="signup-btn" onClick={() => setPage("register")}>
                  Sign Up
                </button>
              </>
            )
          )}
        </div>
      </nav>

      {page === "home" && <Home setPage={setPage} />}
      {page === "services" && <Services setPage={setPage} />}
      {page === "login" && <Login setPage={setPage} setUser={setUser} setUserType={setUserType} />}
      {page === "register" && <Register setPage={setPage} />}
      {page === "forgot-password" && <ForgotPassword setPage={setPage} />}
      {page === "driver-login" && <DriverLogin setPage={setPage} setUser={setUser} setUserType={setUserType} />}
      {page === "driver-register" && <DriverRegister setPage={setPage} />}
      {page === "dashboard" && (
        <RideDashboard user={user} onLogout={handleLogout} />
      )}
      {page === "driver-dashboard" && (
        <DriverDashboard user={user} onLogout={handleLogout} />
      )}
    </div>
  );
}

function Home({ setPage }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <p className="tagline">
          <span className="tagline-dot" />
          Smart Ride Booking Platform
        </p>

        <h1>
          Book Your Ride <span>Faster</span>, Safer, Smarter
        </h1>

        <p className="hero-text">
          RideMate lets you book Bike, Auto, Cab, and Ambulance services from one
          modern platform — just like your favourite ride app.
        </p>

        <div className="hero-buttons">
          <button className="primary-btn" onClick={() => setPage("login")}>
            Book Ride Now
          </button>
          <button className="secondary-btn" onClick={() => setPage("driver-login")}>
            Driver Partner Login
          </button>
        </div>

        <div className="feature-row">
          <div className="feature-pill">⚡ Fast Booking</div>
          <div className="feature-pill">🔒 Safe Travel</div>
          <div className="feature-pill">📍 Live Tracking</div>
        </div>
      </div>

      <div className="hero-card">
        <div className="phone-mockup">
          <div className="phone-screen">
            <div className="phone-header">
              <h3>Choose your ride</h3>
              <p>Porur → T Nagar</p>
            </div>
            <div className="phone-map">
              <RideMap
                pickup={{ lat: 13.0358, lng: 80.2020 }}
                drop={{ lat: 13.0418, lng: 80.2341 }}
                height="140px"
                className="phone-map-inner"
              />
            </div>
            <div className="phone-body">
              {RIDE_TYPES.map((ride) => (
                <div key={ride.id} className="ride-option">
                  <div className={`ride-option-icon ${ride.bg}`}>{ride.icon}</div>
                  <div className="ride-option-info">
                    {ride.name}
                    <span>{ride.eta} away</span>
                  </div>
                  <div className="ride-option-price">{ride.price}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Services({ setPage }) {
  const services = [
    { icon: "🏍", bg: "#e8f5e9", title: "Bike Booking", desc: "Quick and affordable bike rides for daily commutes." },
    { icon: "🛺", bg: "#fff8e1", title: "Auto Booking", desc: "Easy auto rickshaw booking for short city trips." },
    { icon: "🚗", bg: "#e3f2fd", title: "Cab Booking", desc: "Comfortable cab rides for office and family travel." },
    { icon: "🚑", bg: "#ffebee", title: "Ambulance", desc: "Emergency medical transport when every second counts." },
  ];

  return (
    <section className="section">
      <h2>Our Services</h2>
      <p className="section-subtitle">Everything you need to get around the city</p>

      <div className="cards">
        {services.map((s) => (
          <div key={s.title} className="card">
            <div className="card-icon" style={{ background: s.bg }}>{s.icon}</div>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>

      <button
        className="primary-btn"
        style={{ marginTop: 40 }}
        onClick={() => setPage("login")}
      >
        Get Started
      </button>
    </section>
  );
}

function Login({ setPage, setUser, setUserType }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loginUser = async () => {
    if (!email || !password) {
      setMessage("Please enter email and password");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const data = await api.login({ email, password });
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("userType", "user");
      setUser(data.user);
      setUserType("user");
      setPage("dashboard");
    } catch (err) {
      setMessage(err.message || "Backend server not connected");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <button className="back-btn" onClick={() => setPage("home")}>
          ← Back to Home
        </button>
        <h2>Welcome back</h2>
        <p className="auth-subtitle">Login to your RideMate account</p>

        <div className="input-group">
          <label>Email address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loginUser()}
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loginUser()}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px", fontSize: "14px" }}>
            <span style={{ color: "#2196f3", cursor: "pointer" }} onClick={() => setPage("forgot-password")}>Forgot Password?</span>
        </div>

        <button className="auth-submit" onClick={loginUser} disabled={loading}>
          {loading && <span className="loading-spinner" />}
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && (
          <p className={`message ${message.includes("successful") ? "success" : "error"}`}>
            {message}
          </p>
        )}

        <p className="switch-text">
          New user? <span onClick={() => setPage("register")}>Create account</span>
        </p>
        <p className="switch-text">
            Are you a driver? <span onClick={() => setPage("driver-login")}>Driver login</span>
        </p>
      </div>
    </section>
  );
}

function ForgotPassword({ setPage }) {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [step, setStep] = useState(1); // 1: email, 2: otp
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSendOtp = async () => {
        if (!email) return setMessage("Enter email");
        setLoading(true);
        try {
            await api.forgotPassword(email);
            setStep(2);
            setMessage("OTP sent to your email");
        } catch (err) {
            setMessage(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otp) return setMessage("Enter OTP");
        setLoading(true);
        try {
            await api.verifyOtp(email, otp);
            setMessage("OTP verified! Redirecting to login...");
            setTimeout(() => setPage("login"), 2000);
        } catch (err) {
            setMessage(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="auth-page">
            <div className="auth-card">
                <button className="back-btn" onClick={() => setPage("login")}>← Back to Login</button>
                <h2>Forgot Password</h2>
                <p className="auth-subtitle">Verify your email with OTP</p>

                {step === 1 ? (
                    <div className="input-group">
                        <label>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                        <button className="auth-submit" onClick={handleSendOtp} disabled={loading} style={{ marginTop: "20px" }}>
                            {loading ? "Sending..." : "Send OTP"}
                        </button>
                    </div>
                ) : (
                    <div className="input-group">
                        <label>Enter OTP</label>
                        <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit OTP" />
                        <button className="auth-submit" onClick={handleVerifyOtp} disabled={loading} style={{ marginTop: "20px" }}>
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>
                    </div>
                )}
                {message && <p className="message">{message}</p>}
            </div>
        </section>
    )
}

function Register({ setPage }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const registerUser = async () => {
    if (!form.name || !form.email || !form.phone || !form.password) {
      setMessage("Please fill in all fields");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      await api.register(form);
      setMessage("Registration successful! Redirecting to login...");
      setTimeout(() => setPage("login"), 1500);
    } catch (err) {
      setMessage(err.message || "Backend server not connected");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <button className="back-btn" onClick={() => setPage("home")}>
          ← Back to Home
        </button>
        <h2>Create account</h2>
        <p className="auth-subtitle">Join RideMate and start booking rides</p>

        {["name", "email", "phone", "password"].map((field) => (
          <div key={field} className="input-group">
            <label>
              {field === "name"
                ? "Full name"
                : field === "phone"
                  ? "Phone number"
                  : field.charAt(0).toUpperCase() + field.slice(1)}
            </label>
            <input
              type={field === "password" ? "password" : field === "email" ? "email" : "text"}
              placeholder={
                field === "name"
                  ? "John Doe"
                  : field === "email"
                    ? "you@example.com"
                    : field === "phone"
                      ? "9876543210"
                      : "Create a password"
              }
              value={form[field]}
              onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            />
          </div>
        ))}

        <button className="auth-submit" onClick={registerUser} disabled={loading}>
          {loading && <span className="loading-spinner" />}
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        {message && (
          <p className={`message ${message.includes("successful") ? "success" : "error"}`}>
            {message}
          </p>
        )}

        <p className="switch-text">
          Already have an account? <span onClick={() => setPage("login")}>Login</span>
        </p>
      </div>
    </section>
  );
}

function RideDashboard({ user, onLogout }) {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [places, setPlaces] = useState([]);
  const [estimate, setEstimate] = useState(null);
  const [activeRide, setActiveRide] = useState(null);
  const [finding, setFinding] = useState(false);
  const [booking, setBooking] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);
  const [routeMetrics, setRouteMetrics] = useState(null);

  useEffect(() => {
    api.getPlaces().then((data) => setPlaces(normalizePlaces(data.places))).catch(() => {});
  }, []);

  const pickupCoord = useMemo(() => getPlaceCoord(places, pickup), [places, pickup]);
  const dropCoord = useMemo(() => getPlaceCoord(places, drop), [places, drop]);

  if (activeRide) {
    return (
      <DriverTracking
        ride={activeRide}
        places={places}
        onCancel={() => setActiveRide(null)}
      />
    );
  }

  const filterSuggestions = (value) =>
    places.filter(
      (place) =>
        value &&
        place.name.toLowerCase().startsWith(value.toLowerCase()) &&
        place.name !== value
    );

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported on this device");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCurrentLocation(coords);
        const nearest = findNearestPlace(places, pos.coords.latitude, pos.coords.longitude);
        if (nearest) setPickup(nearest.name);
        else setError("Could not find a nearby location");
        setEstimate(null);
        setRouteMetrics(null);
        setLocating(false);
      },
      () => {
        setError("Unable to access your location");
        setLocating(false);
      }
    );
  };

  const findRides = async () => {
    if (!pickup || !drop) return;
    setFinding(true);
    setEstimate(null);
    setError("");
    try {
      const data = await api.estimateFare(pickup, drop);
      setEstimate(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setFinding(false);
    }
  };

  const bookRide = async (rideType) => {
    setBooking(true);
    setError("");
    try {
      const ride = await api.bookRide(pickup, drop, rideType);
      setActiveRide(ride);
    } catch (err) {
      setError(err.message);
    } finally {
      setBooking(false);
    }
  };

  const rideOptions = estimate?.options?.filter((o) => o.ride_type !== "Ambulance") ?? [];
  const ambulanceOption = estimate?.options?.find((o) => o.ride_type === "Ambulance");

  return (
    <section className="dashboard dashboard-with-map">
      <div className="dashboard-map-wrap">
        <RideMap
          pickup={pickupCoord}
          drop={dropCoord}
          currentLocation={currentLocation}
          height="100%"
          onRouteCalculated={setRouteMetrics}
        />
        <div className="map-overlay-badge">
          {pickup && drop ? `${pickup} → ${drop}` : "Select pickup & drop on map"}
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="dashboard-header">
          <div>
            <h2>Hi, {user?.name?.split(" ")[0]} 👋</h2>
            <p>Where would you like to go today?</p>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>

        <div className="ride-search-box">
          <div className="search-box-top">
            <h3>Enter your trip details</h3>
            <button
              type="button"
              className="locate-btn"
              onClick={useCurrentLocation}
              disabled={locating || !places.length}
            >
              {locating ? "..." : "📍 My location"}
            </button>
          </div>

          <div className="location-inputs">
            <div className="location-line" />
            <div className="location-dot pickup" />
            <div className="location-dot drop" />

            <div className="location-input-wrap">
              <input
                type="text"
                placeholder="Pickup location"
                value={pickup}
                onChange={(e) => {
                  setPickup(e.target.value);
                  setEstimate(null);
                  setRouteMetrics(null);
                }}
              />
              {filterSuggestions(pickup).length > 0 && (
                <div className="suggestions">
                  {filterSuggestions(pickup).map((place) => (
                    <div
                      key={place.name}
                      className="suggestion-item"
                      onClick={() => {
                        setPickup(place.name);
                        setRouteMetrics(null);
                      }}
                    >
                      {place.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="location-input-wrap">
              <input
                type="text"
                placeholder="Drop location"
                value={drop}
                onChange={(e) => {
                  setDrop(e.target.value);
                  setEstimate(null);
                  setRouteMetrics(null);
                }}
              />
              {filterSuggestions(drop).length > 0 && (
                <div className="suggestions">
                  {filterSuggestions(drop).map((place) => (
                    <div
                      key={place.name}
                      className="suggestion-item"
                      onClick={() => {
                        setDrop(place.name);
                        setRouteMetrics(null);
                      }}
                    >
                      {place.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            className="find-rides-btn"
            onClick={findRides}
            disabled={!pickup || !drop || finding}
          >
            {finding && <span className="loading-spinner" />}
            {finding ? "Finding rides..." : "Find Rides"}
          </button>

          {error && <p className="message error" style={{ marginTop: 14 }}>{error}</p>}
        </div>

        {estimate && (
          <div className="fare-section">
            <div className="fare-section-header">
              <h3>Choose a ride</h3>
              <span className="distance-badge">
                {routeMetrics
                  ? `${routeMetrics.distanceText} (${routeMetrics.durationText} travel)`
                  : `${estimate.distance_km} km`}
              </span>
            </div>

            <div className="fare-grid">
              {rideOptions.map((fare) => {
                const meta = RIDE_META[fare.ride_type];
                const displayFare = routeMetrics
                  ? (fare.ride_type === "Ambulance" ? 0 : Math.round(routeMetrics.distanceKm * fare.rate_per_km))
                  : fare.fare;

                return (
                  <div key={fare.ride_type} className="fare-card">
                    <div className={`fare-icon ${meta.bg}`}>{meta.icon}</div>
                    <div className="fare-details">
                      <h4>{fare.ride_type}</h4>
                      <p className="eta">
                        {fare.eta_minutes} min away
                        {routeMetrics && ` · ${routeMetrics.durationText} travel`}
                      </p>
                    </div>
                    <span className="fare-price">₹{displayFare}</span>
                    <button
                      className="choose-btn"
                      disabled={booking}
                      onClick={() => bookRide(fare.ride_type)}
                    >
                      {booking ? "..." : "Book"}
                    </button>
                  </div>
                );
              })}

              {ambulanceOption && (
                <div className="fare-card ambulance-fare">
                  <div className="fare-icon ambulance">🚑</div>
                  <div className="fare-details">
                    <h4>Ambulance</h4>
                    <p className="eta">Emergency service</p>
                  </div>
                  <span className="fare-price">No fare</span>
                  <button
                    className="choose-btn emergency"
                    disabled={booking}
                    onClick={() => bookRide("Ambulance")}
                  >
                    SOS
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}


function DriverTracking({ ride, places, onCancel }) {
  const [cancelling, setCancelling] = useState(false);
  const meta = RIDE_META[ride.ride_type] || { icon: "🚕", bg: "cab" };
  const driver = ride.driver;

  const pickupCoord = getPlaceCoord(places, ride.pickup);
  const dropCoord = getPlaceCoord(places, ride.drop);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await api.cancelRide(ride.id);
      onCancel();
    } catch {
      onCancel();
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="tracking-page">
      <div className="map-area">
        <RideMap
          pickup={pickupCoord}
          drop={dropCoord}
          driverEmoji={meta.icon}
          animateDriver
          height="100%"
        />
      </div>

      <div className="tracking-sheet">
        <div className="sheet-handle" />

        <div className="eta-banner">Arriving in {ride.eta_minutes} minutes</div>

        <div className="tracking-status">
          <div className="status-dot" />
          <div>
            <h2>Driver is on the way</h2>
            <p>Your {ride.ride_type} ride has been confirmed</p>
          </div>
        </div>

        <span className="ride-type-badge">{ride.ride_type} Ride · ₹{ride.fare}</span>

        {driver && (
          <div className="driver-card">
            <div className="driver-avatar">{driver.name.charAt(0)}</div>
            <div className="driver-info">
              <h3>{driver.name}</h3>
              <p>{driver.vehicle_number} · {ride.ride_type}</p>
            </div>
            <div className="driver-rating">
              <strong>{driver.rating} ★</strong>
              <span>{driver.total_rides}+ rides</span>
            </div>
          </div>
        )}

        <div className="tracking-details">
          <div className="detail-item">
            <label>Phone</label>
            <span>+91 {driver?.phone}</span>
          </div>
          <div className="detail-item">
            <label>OTP</label>
            <span>{ride.otp}</span>
          </div>
        </div>

        <div className="tracking-actions">
          <a className="call-btn" href={`tel:${driver?.phone}`} style={{ textAlign: "center", textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
            📞 Call Driver
          </a>
          <button className="cancel-btn" onClick={handleCancel} disabled={cancelling}>
            {cancelling ? "Cancelling..." : "Cancel Ride"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
