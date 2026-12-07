/**
 * frontend/src/pages/ProductDetailsPage.jsx
 * Purpose: Displays full details for a single item, owner metadata (without exposing
 * email or phone numbers), and a secure "Contact Owner" inquiry form.
 */

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  Tag,
  UserCheck,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import './ProductDetailsPage.css';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Contact owner form state
  const [showContactForm, setShowContactForm] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [contactFeedback, setContactFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setSenderName((prev) => prev || user.display_name || user.username);
      setSenderContact((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    let mounted = true;
    async function fetchDetails() {
      setLoading(true);
      setError('');
      try {
        const response = await axiosClient.get(`/api/items/${id}/`);
        if (mounted) setItem(response.data.item);
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.status === 404
              ? 'This item could not be found or has been removed.'
              : 'Could not load item details. Please try again.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchDetails();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setContactFeedback({ type: '', text: '' });

    try {
      const response = await axiosClient.post(`/api/items/${id}/contact/`, {
        sender_name: senderName,
        sender_contact: senderContact,
        message,
      });
      setContactFeedback({ type: 'success', text: response.data.message });
      setMessage('');
      setShowContactForm(false);
    } catch (err) {
      const errData = err.response?.data;
      const firstError = errData?.errors
        ? Object.values(errData.errors).flat()[0]
        : errData?.error;
      setContactFeedback({
        type: 'error',
        text: firstError || 'Unable to send your message. Please check all fields.',
      });
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-shell">
        <div className="state-card">
          <p>Loading item details...</p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container page-shell">
        <div className="state-card">
          <h3>Listing Not Found</h3>
          <p>{error}</p>
          <Link to="/explore" className="btn btn-primary">
            Back to Explore
          </Link>
        </div>
      </div>
    );
  }

  const typeClass =
    item.listing_type === 'Sell'
      ? 'badge-sell'
      : item.listing_type === 'Donate'
      ? 'badge-donate'
      : 'badge-exchange';

  return (
    <div className="container page-shell">
      <Link to="/explore" className="back-link">
        <ArrowLeft size={17} />
        Back to Explore Items
      </Link>

      <div className="details-layout">
        <div className="details-image-card">
          {item.image_url ? (
            <img src={item.image_url} alt={item.title} />
          ) : (
            <div className="details-image-placeholder">
              <Package size={56} />
              <span>No Product Image Provided</span>
            </div>
          )}
        </div>

        <div className="details-info-card">
          <div className="details-badges">
            <span className={`badge ${typeClass}`}>{item.listing_type}</span>
            <span className="badge badge-neutral">{item.category}</span>
            {!item.is_available && (
              <span className="badge badge-unavailable">Unavailable</span>
            )}
          </div>

          <h1>{item.title}</h1>

          {item.listing_type === 'Sell' && item.price !== null ? (
            <div className="details-price">
              ₹{Number(item.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </div>
          ) : (
            <div className="details-price-alt">
              {item.listing_type === 'Donate'
                ? 'Free Community Donation'
                : 'Available for Exchange'}
            </div>
          )}

          <p className="details-description">{item.description}</p>

          <div className="details-specs">
            <div className="spec-item">
              <Tag size={17} />
              <div>
                <span>Condition</span>
                <strong>{item.condition}</strong>
              </div>
            </div>
            <div className="spec-item">
              <MapPin size={17} />
              <div>
                <span>Pickup Location</span>
                <strong>{item.location}</strong>
              </div>
            </div>
            <div className="spec-item">
              <Calendar size={17} />
              <div>
                <span>Listed On</span>
                <strong>{item.created_display}</strong>
              </div>
            </div>
          </div>

          {/* Owner Info (Security: never displays email or phone number) */}
          <div className="owner-box">
            <div className="owner-avatar">
              {(item.owner.display_name || 'U')[0].toUpperCase()}
            </div>
            <div className="owner-meta">
              <div className="owner-name">
                <strong>{item.owner.display_name}</strong>
                <span>@{item.owner.username}</span>
              </div>
              <small>
                <UserCheck size={14} /> Member since {item.owner.member_since} · Contact
                details kept private
              </small>
            </div>
          </div>

          {contactFeedback.text && (
            <div
              className={`feedback-banner ${
                contactFeedback.type === 'success'
                  ? 'feedback-success'
                  : 'feedback-error'
              }`}
            >
              {contactFeedback.text}
            </div>
          )}

          <div className="details-actions">
            {item.is_owner ? (
              <>
                <Link to={`/edit-item/${item.id}`} className="btn btn-primary">
                  <Edit3 size={17} />
                  Edit This Listing
                </Link>
                <Link to="/my-listings" className="btn btn-secondary">
                  Manage in My Listings
                </Link>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={!item.is_available}
                onClick={() => setShowContactForm((prev) => !prev)}
              >
                <Mail size={17} />
                {item.is_available ? 'Contact Owner' : 'Item Currently Unavailable'}
              </button>
            )}
          </div>

          {showContactForm && !item.is_owner && (
            <form className="contact-owner-form" onSubmit={handleContactSubmit}>
              <div className="contact-privacy-note">
                <ShieldCheck size={16} />
                <span>
                  Your message is delivered privately to the owner without exposing
                  either user&apos;s personal details publicly.
                </span>
              </div>

              <div className="form-row">
                <label htmlFor="sender-name">Your Name</label>
                <input
                  id="sender-name"
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>

              <div className="form-row">
                <label htmlFor="sender-contact">How can the owner reply to you?</label>
                <input
                  id="sender-contact"
                  type="text"
                  required
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder="e.g., College email or preferred pickup note"
                />
              </div>

              <div className="form-row">
                <label htmlFor="inquiry-message">Message</label>
                <textarea
                  id="inquiry-message"
                  rows="3"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about availability, pickup time, or propose an exchange..."
                />
              </div>

              <div className="contact-form-btns">
                <button type="submit" className="btn btn-primary" disabled={sending}>
                  <CheckCircle2 size={16} />
                  {sending ? 'Sending...' : 'Send Message'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowContactForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
