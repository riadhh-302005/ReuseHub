/**
 * frontend/src/pages/LoginPage.jsx
 * Purpose: Session-based Django user login page.
 */

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ username, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.error || 'Login failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-shell auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="logo-mark">
            <Leaf size={20} />
          </span>
          <span>ReuseHub</span>
        </div>

        <h1>Welcome Back</h1>
        <p className="auth-subtitle">
          Sign in to list items for reuse, manage your listings, and view messages.
        </p>

        {error && <div className="feedback-banner feedback-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            <LogIn size={17} />
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-hint">
          <strong>Demo Account:</strong> username <code>demo_user</code> · password{' '}
          <code>ReuseHub123!</code>
        </div>

        <p className="auth-switch">
          New to ReuseHub? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
