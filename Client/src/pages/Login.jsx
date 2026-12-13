import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_ORIGIN } from '../utils/media';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await axios.post(`${API_ORIGIN}/api/auth/login`, { email, password });
      const token = res.data?.token || res.data?.data?.token;
      if (token) {
        localStorage.setItem('modimal_token', token);
      }
      navigate('/welcome');
    } catch (err) {
      setError(err.response?.data?.message || 'Daxil olmaq mümkün olmadı.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div data-page="auth" className="auth-page-box">
      <div className="bundles-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Login</span>
      </div>

      <div className="auth-card">
        <h1>Log In</h1>
        <p className="auth-subtitle">Welcome back to Modimal.</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Signing In...' : 'Log In'}
          </button>
        </form>

        <p className="auth-switch">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;