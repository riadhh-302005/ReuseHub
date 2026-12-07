/**
 * frontend/src/pages/ProfilePage.jsx
 * Purpose: Displays the authenticated user's profile, account activity stats,
 * profile update form, and logout button.
 */

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, updateProfile, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '');
      setLastName(user.last_name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const response = await updateProfile({
        first_name: firstName,
        last_name: lastName,
        email,
      });
      setFeedback({ type: 'success', text: response.message });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.error || 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="container page-shell">
      <div className="profile-layout">
        <aside className="profile-summary-card">
          <div className="profile-avatar">
            {(user?.display_name || user?.username || 'U')[0].toUpperCase()}
          </div>
          <h2>{user?.display_name || user?.username}</h2>
          <span className="profile-handle">@{user?.username}</span>
          <p className="profile-joined">Member since {user?.date_joined}</p>

          <div className="profile-stats">
            <div>
              <strong>{user?.stats?.total_items ?? 0}</strong>
              <span>Total Listings</span>
            </div>
            <div>
              <strong>{user?.stats?.available_items ?? 0}</strong>
              <span>Available</span>
            </div>
            <div>
              <strong>{user?.stats?.inquiries_count ?? 0}</strong>
              <span>Inquiries</span>
            </div>
          </div>

          <div className="profile-side-actions">
            <Link to="/my-listings" className="btn btn-secondary">
              <Package size={16} /> Manage My Listings
            </Link>
            <button type="button" className="btn btn-danger" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </aside>

        <section className="profile-form-card">
          <span className="section-eyebrow">Account Settings</span>
          <h1>Your ReuseHub Profile</h1>
          <p className="profile-privacy-banner">
            <ShieldCheck size={16} />
            Your email address is kept private and is never shown on public product pages.
          </p>

          {feedback.text && (
            <div
              className={`feedback-banner ${
                feedback.type === 'success' ? 'feedback-success' : 'feedback-error'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSave} className="profile-form">
            <div className="form-field">
              <label htmlFor="prof-username">Username</label>
              <input id="prof-username" type="text" value={user?.username || ''} disabled />
            </div>

            <div className="auth-two-col">
              <div className="form-field">
                <label htmlFor="prof-first">First Name</label>
                <input
                  id="prof-first"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prof-last">Last Name</label>
                <input
                  id="prof-last"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="prof-email">Private Email Address</label>
              <input
                id="prof-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={17} />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
