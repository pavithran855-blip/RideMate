import { useState, useEffect } from "react";
import { api } from "../api";

function DriverDashboard({ user, onLogout }) {
  const [driver, setDriver] = useState(user);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchRides();
    const interval = setInterval(fetchRides, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchRides = async () => {
    try {
      const data = await api.getDriverRides();
      setRides(data);
    } catch (err) {
      console.error("Failed to fetch rides", err);
    }
  };

  const toggleOnline = async () => {
    try {
      const updated = await api.updateDriverAvailability(!driver.is_online);
      setDriver(updated);
      localStorage.setItem("user", JSON.stringify(updated));
    } catch (err) {
      setMessage("Failed to update status");
    }
  };

  const handleAccept = async (rideId) => {
    try {
      await api.acceptRide(rideId);
      fetchRides();
      setMessage("Ride accepted!");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleReject = async (rideId) => {
    try {
      await api.rejectRide(rideId);
      fetchRides();
      setMessage("Ride rejected");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleComplete = async (rideId) => {
    try {
      await api.completeRide(rideId);
      fetchRides();
      setMessage("Ride completed! Good job.");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const updateLocation = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (pos) => {
            try {
                const updated = await api.updateDriverLocation(pos.coords.latitude, pos.coords.longitude);
                setDriver(updated);
                setMessage("Location updated");
            } catch (err) {
                console.error(err);
            }
        });
    }
  }

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Driver Dashboard</h2>
          <p>Welcome back, {driver?.name}!</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
            <button
                className={`primary-btn ${driver?.is_online ? "offline-btn" : "online-btn"}`}
                onClick={toggleOnline}
                style={{ backgroundColor: driver?.is_online ? "#f44336" : "#4caf50" }}
            >
                {driver?.is_online ? "Go Offline" : "Go Online"}
            </button>
            <button className="logout-btn" onClick={onLogout}>
                Logout
            </button>
        </div>
      </div>

      {message && <p className="message success">{message}</p>}

      <div className="driver-stats-grid" style={{ display: "flex", gap: "20px", marginBottom: "30px" }}>
          <div className="stat-card" style={{ flex: 1, padding: "20px", background: "#f5f5f5", borderRadius: "10px" }}>
              <h4>Status</h4>
              <p style={{ fontSize: "24px", fontWeight: "bold", color: driver?.is_online ? "green" : "red" }}>
                  {driver?.is_online ? "Online" : "Offline"}
              </p>
          </div>
          <div className="stat-card" style={{ flex: 1, padding: "20px", background: "#f5f5f5", borderRadius: "10px" }}>
              <h4>Rating</h4>
              <p style={{ fontSize: "24px", fontWeight: "bold" }}>{driver?.rating} ★</p>
          </div>
          <div className="stat-card" style={{ flex: 1, padding: "20px", background: "#f5f5f5", borderRadius: "10px" }}>
              <h4>Total Rides</h4>
              <p style={{ fontSize: "24px", fontWeight: "bold" }}>{driver?.total_rides}</p>
          </div>
      </div>

      <div className="rides-section">
        <h3>Assigned Rides</h3>
        {rides.length === 0 ? (
          <p className="no-rides">No rides assigned currently.</p>
        ) : (
          <div className="ride-list">
            {rides.map((ride) => (
              <div key={ride.id} className="ride-item-card" style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "10px", marginBottom: "15px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                        <strong>{ride.pickup} → {ride.drop}</strong>
                        <p>{ride.ride_type} · ₹{ride.fare} · {ride.distance_km} km</p>
                        <p>Status: <span style={{ textTransform: "capitalize", fontWeight: "bold" }}>{ride.status}</span></p>
                        {ride.status === "ongoing" && <p><strong>OTP: {ride.otp}</strong></p>}
                    </div>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                        {ride.status === "assigned" && (
                            <>
                                <button className="choose-btn" onClick={() => handleAccept(ride.id)}>Accept</button>
                                <button className="cancel-btn" onClick={() => handleReject(ride.id)}>Reject</button>
                            </>
                        )}
                        {ride.status === "ongoing" && (
                            <button className="primary-btn" onClick={() => handleComplete(ride.id)}>Complete Ride</button>
                        )}
                    </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="profile-section" style={{ marginTop: "40px" }}>
          <h3>Vehicle Information</h3>
          <div style={{ background: "#fff", padding: "20px", borderRadius: "10px", border: "1px solid #eee" }}>
              <p><strong>Vehicle:</strong> {driver?.vehicle_type} ({driver?.vehicle_number})</p>
              <p><strong>License:</strong> {driver?.license_number}</p>
              <button className="secondary-btn" onClick={updateLocation} style={{ marginTop: "10px" }}>Update Location</button>
          </div>
      </div>
    </section>
  );
}

export default DriverDashboard;
