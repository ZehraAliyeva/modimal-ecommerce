import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_ORIGIN } from '../utils/media';

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await axios.post(`${API_ORIGIN}/api/auth/register`, {
        name,
        email,
        password,
      });
      const token = res.data?.token || res.data?.data?.token;
      if (token) {
        localStorage.setItem('modimal_token', token);
      }
      navigate('/welcome');
    } catch (err) {
      setError(err.response?.data?.message || 'Qeydiyyat zamanı xəta baş verdi.');
    } finally {
      setSubmitting(false);
    }
  };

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
            Full Name
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </label>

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
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </label>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Register'}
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