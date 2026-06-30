import { useState } from "react";
import { api } from "../api";

function DriverRegister({ setPage }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    vehicle_type: "Bike",
    vehicle_number: "",
    license_number: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const registerDriver = async () => {
    if (Object.values(form).some((v) => !v)) {
      setMessage("Please fill in all fields");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      await api.driverRegister(form);
      setMessage("Driver registration successful! Redirecting to login...");
      setTimeout(() => setPage("driver-login"), 1500);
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
        <h2>Driver Registration</h2>
        <p className="auth-subtitle">Join RideMate as a Driver partner</p>

        <div className="input-group">
          <label>Full name</label>
          <input
            type="text"
            placeholder="John Doe"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="input-group">
          <label>Email address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="input-group">
          <label>Phone number</label>
          <input
            type="text"
            placeholder="9876543210"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <div className="input-group">
          <label>Vehicle Type</label>
          <select
            value={form.vehicle_type}
            onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}
            className="auth-select"
          >
            <option value="Bike">Bike</option>
            <option value="Auto">Auto</option>
            <option value="Cab">Cab</option>
          </select>
        </div>

        <div className="input-group">
          <label>Vehicle Number</label>
          <input
            type="text"
            placeholder="TN 01 AB 1234"
            value={form.vehicle_number}
            onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })}
          />
        </div>

        <div className="input-group">
          <label>License Number</label>
          <input
            type="text"
            placeholder="DL-1234567890"
            value={form.license_number}
            onChange={(e) => setForm({ ...form, license_number: e.target.value })}
          />
        </div>

        <button className="auth-submit" onClick={registerDriver} disabled={loading}>
          {loading && <span className="loading-spinner" />}
          {loading ? "Creating account..." : "Register as Driver"}
        </button>

        {message && (
          <p className={`message ${message.includes("successful") ? "success" : "error"}`}>
            {message}
          </p>
        )}

        <p className="switch-text">
          Already a driver? <span onClick={() => setPage("driver-login")}>Login</span>
        </p>
      </div>
    </section>
  );
}

export default DriverRegister;
