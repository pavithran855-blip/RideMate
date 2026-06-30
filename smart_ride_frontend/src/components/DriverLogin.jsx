import { useState } from "react";
import { api } from "../api";

function DriverLogin({ setPage, setUser, setUserType }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loginDriver = async () => {
    if (!email || !password) {
      setMessage("Please enter email and password");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const data = await api.driverLogin({ email, password });
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.driver));
      localStorage.setItem("userType", "driver");
      setUser(data.driver);
      setUserType("driver");
      setPage("driver-dashboard");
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
        <h2>Driver Login</h2>
        <p className="auth-subtitle">Login to your RideMate Driver account</p>

        <div className="input-group">
          <label>Email address</label>
          <input
            type="email"
            placeholder="driver@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loginDriver()}
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loginDriver()}
          />
        </div>

        <button className="auth-submit" onClick={loginDriver} disabled={loading}>
          {loading && <span className="loading-spinner" />}
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && (
          <p className={`message ${message.includes("successful") ? "success" : "error"}`}>
            {message}
          </p>
        )}

        <p className="switch-text">
          New driver? <span onClick={() => setPage("driver-register")}>Create driver account</span>
        </p>
        <p className="switch-text">
            Are you a user? <span onClick={() => setPage("login")}>User login</span>
        </p>
      </div>
    </section>
  );
}

export default DriverLogin;
