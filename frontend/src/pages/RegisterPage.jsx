/**
 * frontend/src/pages/RegisterPage.jsx
 * Purpose: Registers a new user via Django's UserRegisterForm and establishes a session.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    password1: '',
    password2: '',
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');

    if (formData.password1 !== formData.password2) {
      setErrors({ password2: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      await register(formData);
      navigate('/', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const [key, messages] of Object.entries(data.errors)) {
          mapped[key] = Array.isArray(messages) ? messages[0] : String(messages);
        }
        setErrors(mapped);
      }
      setGeneralError(data?.error || 'Could not create account. Please review fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-shell auth-shell">
      <div className="auth-card auth-card-wide">
        <div className="auth-brand">
          <span className="logo-mark">
            <Leaf size={20} />
          </span>
          <span>ReuseHub</span>
        </div>

        <h1>Create Your Account</h1>
        <p className="auth-subtitle">
          Join the community to sell, donate, or exchange pre-loved goods responsibly.
        </p>

        {generalError && <div className="feedback-banner feedback-error">{generalError}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-two-col">
            <div className="form-field">
              <label htmlFor="reg-first">First Name *</label>
              <input
                id="reg-first"
                type="text"
                required
                value={formData.first_name}
                onChange={handleChange('first_name')}
                placeholder="e.g., Priya"
              />
              {errors.first_name && <span className="field-error">{errors.first_name}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="reg-last">Last Name</label>
              <input
                id="reg-last"
                type="text"
                value={formData.last_name}
                onChange={handleChange('last_name')}
                placeholder="e.g., Verma"
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="reg-username">Username *</label>
            <input
              id="reg-username"
              type="text"
              required
              value={formData.username}
              onChange={handleChange('username')}
              placeholder="Choose a unique username"
            />
            {errors.username && <span className="field-error">{errors.username}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="reg-email">Email Address *</label>
            <input
              id="reg-email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange('email')}
              placeholder="you@example.com (never shown publicly)"
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="auth-two-col">
            <div className="form-field">
              <label htmlFor="reg-pass1">Password *</label>
              <input
                id="reg-pass1"
                type="password"
                required
                value={formData.password1}
                onChange={handleChange('password1')}
                placeholder="At least 8 characters"
              />
              {errors.password1 && <span className="field-error">{errors.password1}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="reg-pass2">Confirm Password *</label>
              <input
                id="reg-pass2"
                type="password"
                required
                value={formData.password2}
                onChange={handleChange('password2')}
                placeholder="Repeat password"
              />
              {errors.password2 && <span className="field-error">{errors.password2}</span>}
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
            <UserPlus size={17} />
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </div>
  );
}
