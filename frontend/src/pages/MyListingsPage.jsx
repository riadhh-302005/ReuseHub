/**
 * frontend/src/pages/MyListingsPage.jsx
 * Purpose: Displays all listings owned by the logged-in user with actions to
 * view, edit, delete, or toggle availability, plus received buyer inquiries.
 */

import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  Eye,
  Mail,
  Package,
  PlusCircle,
  Power,
  Trash2,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import './MyListingsPage.css';

export default function MyListingsPage() {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({
    type: location.state?.message ? 'success' : '',
    text: location.state?.message || '',
  });

  const loadMyListings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axiosClient.get('/api/my-listings/');
      setItems(response.data.items || []);
      setInquiries(response.data.inquiries || []);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load your listings.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyListings();
  }, [loadMyListings]);

  const handleToggleAvailability = async (item) => {
    try {
      const response = await axiosClient.post(
        `/api/items/${item.id}/toggle-availability/`
      );
      const updated = response.data.item;
      setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)));
      setFeedback({ type: 'success', text: response.data.message });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.error || 'Could not update availability.',
      });
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${item.title}"?`
    );
    if (!confirmed) return;

    try {
      const response = await axiosClient.delete(`/api/items/${item.id}/delete/`);
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      setFeedback({ type: 'success', text: response.data.message });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.error || 'Could not delete listing.',
      });
    }
  };

  return (
    <div className="container page-shell">
      <div className="my-listings-head">
        <div>
          <span className="section-eyebrow">Seller &amp; Donor Dashboard</span>
          <h1>My Listings</h1>
          <p>Manage your active items, mark items unavailable, or respond to inquiries.</p>
        </div>
        <Link to="/add-item" className="btn btn-primary">
          <PlusCircle size={18} />
          Add New Item
        </Link>
      </div>

      {feedback.text && (
        <div
          className={`feedback-banner ${
            feedback.type === 'success' ? 'feedback-success' : 'feedback-error'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="state-card">
          <p>Loading your listings...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="state-card">
          <Package size={42} color="#2d6a4f" style={{ margin: '0 auto' }} />
          <h3>You haven&apos;t listed any items yet</h3>
          <p>List a used or pre-loved electronic, book, jacket, or piece of furniture for reuse today.</p>
          <Link to="/add-item" className="btn btn-primary">
            List Your First Item
          </Link>
        </div>
      ) : (
        <div className="my-listings-list">
          {items.map((item) => (
            <article
              key={item.id}
              className={`my-item-row ${!item.is_available ? 'unavailable-row' : ''}`}
            >
              <div className="my-item-thumb">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.title} />
                ) : (
                  <div className="my-item-placeholder">
                    <Package size={24} />
                  </div>
                )}
              </div>

              <div className="my-item-info">
                <div className="my-item-badges">
                  <span className="badge badge-neutral">{item.category}</span>
                  <span className="badge badge-sell">{item.listing_type}</span>
                  <span
                    className={`badge ${
                      item.is_available ? 'status-active' : 'status-inactive'
                    }`}
                  >
                    {item.is_available ? 'Available' : 'Marked Unavailable'}
                  </span>
                </div>

                <h3>{item.title}</h3>
                <p className="my-item-meta">
                  {item.listing_type === 'Sell' && item.price !== null
                    ? `₹${Number(item.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })} · `
                    : ''}
                  Condition: {item.condition} · {item.location} · Listed {item.created_display}
                </p>
              </div>

              <div className="my-item-actions">
                <Link to={`/items/${item.id}`} className="btn btn-secondary btn-sm">
                  <Eye size={15} /> View
                </Link>
                <Link to={`/edit-item/${item.id}`} className="btn btn-outline btn-sm">
                  <Edit3 size={15} /> Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleToggleAvailability(item)}
                >
                  {item.is_available ? <Power size={15} /> : <CheckCircle2 size={15} />}
                  {item.is_available ? 'Mark Unavailable' : 'Mark Available'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Inquiries Received */}
      <section className="inquiries-section">
        <h2>
          <Mail size={20} /> Inquiries Received ({inquiries.length})
        </h2>

        {inquiries.length === 0 ? (
          <p className="inquiries-empty">
            No messages yet. When someone clicks &ldquo;Contact Owner&rdquo; on one of
            your items, their inquiry will appear here.
          </p>
        ) : (
          <div className="inquiries-grid">
            {inquiries.map((msg) => (
              <div key={msg.id} className="inquiry-card">
                <div className="inquiry-top">
                  <strong>{msg.sender_name}</strong>
                  <span>{msg.created_display}</span>
                </div>
                <div className="inquiry-item-ref">
                  Regarding: <Link to={`/items/${msg.item_id}`}>{msg.item_title}</Link>
                </div>
                <p className="inquiry-body">{msg.message}</p>
                <div className="inquiry-contact">
                  Reply info: <strong>{msg.sender_contact}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
