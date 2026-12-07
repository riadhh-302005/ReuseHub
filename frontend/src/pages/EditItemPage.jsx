/**
 * frontend/src/pages/EditItemPage.jsx
 * Purpose: Allows an item's owner to update an existing listing in Django SQLite.
 */

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Save } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import './ItemForm.css';

const CATEGORIES = [
  'Electronics',
  'Clothes & Fashion',
  'Furniture',
  'Books',
  'Home Appliances',
  'Others',
];

const LISTING_TYPES = ['Sell', 'Donate', 'Exchange'];
const CONDITIONS = ['New', 'Like New', 'Good', 'Used'];

export default function EditItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [listingType, setListingType] = useState('Sell');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('Good');
  const [location, setLocation] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadItem() {
      try {
        const response = await axiosClient.get(`/api/items/${id}/`);
        const item = response.data.item;
        if (!mounted) return;
        if (!item.is_owner) {
          setGeneralError('You do not have permission to edit this listing.');
          setLoading(false);
          return;
        }
        setTitle(item.title);
        setDescription(item.description);
        setCategory(item.category);
        setListingType(item.listing_type);
        setPrice(item.price !== null ? String(item.price) : '');
        setCondition(item.condition);
        setLocation(item.location);
        setIsAvailable(item.is_available);
        setImagePreview(item.image_url || '');
      } catch {
        if (mounted) setGeneralError('Listing not found or could not be loaded.');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadItem();
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');

    if (listingType === 'Sell' && (!price || Number(price) <= 0)) {
      setErrors({ price: 'Please enter a valid price greater than 0.' });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('category', category);
      formData.append('listing_type', listingType);
      if (listingType === 'Sell') {
        formData.append('price', price);
      }
      formData.append('condition', condition);
      formData.append('location', location.trim());
      if (isAvailable) {
        formData.append('is_available', 'true');
      } else {
        formData.append('is_available', '');
      }
      if (imageFile) {
        formData.append('image', imageFile);
      }

      await axiosClient.post(`/api/items/${id}/edit/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      navigate('/my-listings', {
        state: { message: `"${title.trim()}" was updated successfully.` },
      });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const [field, messages] of Object.entries(data.errors)) {
          mapped[field] = Array.isArray(messages) ? messages[0] : String(messages);
        }
        setErrors(mapped);
      }
      setGeneralError(data?.error || 'Could not update listing.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-shell">
        <div className="state-card">
          <p>Loading listing details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-shell">
      <div className="item-form-card">
        <Link to="/my-listings" className="back-link" style={{ marginBottom: 14 }}>
          <ArrowLeft size={16} /> Back to My Listings
        </Link>

        <div className="item-form-head">
          <h1>Edit Listing</h1>
          <p>Update item details, availability status, or replace the product photo.</p>
        </div>

        {generalError && <div className="feedback-banner feedback-error">{generalError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field form-field-full">
              <label htmlFor="edit-title">Item Title *</label>
              <input
                id="edit-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="edit-category">Category *</label>
              <select
                id="edit-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="edit-condition">Condition *</label>
              <select
                id="edit-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="edit-type">Listing Type *</label>
              <select
                id="edit-type"
                value={listingType}
                onChange={(e) => {
                  const nextType = e.target.value;
                  setListingType(nextType);
                  if (nextType !== 'Sell') setPrice('');
                }}
              >
                {LISTING_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="edit-price">
                Price (₹) {listingType === 'Sell' ? '*' : '(Not required)'}
              </label>
              <input
                id="edit-price"
                type="number"
                step="1"
                min="0"
                disabled={listingType !== 'Sell'}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              {errors.price && <span className="field-error">{errors.price}</span>}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="edit-location">Location *</label>
              <input
                id="edit-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              {errors.location && <span className="field-error">{errors.location}</span>}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="edit-description">Description *</label>
              <textarea
                id="edit-description"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {errors.description && (
                <span className="field-error">{errors.description}</span>
              )}
            </div>

            <div className="form-field form-field-full">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                <span>Listing is currently available to the community</span>
              </label>
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="edit-image">Product Image</label>
              <label htmlFor="edit-image" className="upload-dropzone">
                <input
                  id="edit-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {imagePreview ? (
                  <div className="upload-preview">
                    <img src={imagePreview} alt="Current preview" />
                    <span>Click to upload a new photo</span>
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <ImagePlus size={28} />
                    <strong>Upload a product photo</strong>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div className="item-form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Save size={18} />
              {submitting ? 'Saving Changes...' : 'Save Changes'}
            </button>
            <Link to="/my-listings" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
