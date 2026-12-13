import React, { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import axios from "axios";
import { API_URL, getToken, saveAuthSession } from "../utils/auth";

function Register() {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (getToken()) {
    return <Navigate to="/account" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const fullName = `${firstName} ${lastName}`.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (fullName.length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, {
        name: fullName,
        email: cleanEmail,
        password,
      });

      const payload = res.data?.data || res.data;
      const token = payload?.token;
      const user = payload?.user;

      if (!token) {
        setError("Registration failed. Please try again.");
        return;
      }

      saveAuthSession(token, user || { name: fullName, email: cleanEmail });
      navigate("/welcome", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Email may already be registered."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div data-page="auth" className="auth-page-box">
      <div className="bundles-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Register</span>
      </div>

      <div className="auth-card">
        <h1>Create Account</h1>
        <p className="auth-subtitle">Join Modimal for saved favorites and faster checkout.</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            First Name
            <input
              type="text"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
          </label>

          <label>
            Last Name
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Register Now"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;