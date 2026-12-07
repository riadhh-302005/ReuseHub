/**
 * frontend/src/pages/AddItemPage.jsx
 * Purpose: Form page allowing authenticated users to list an item for reuse
 * with image upload, client-side validation, Django ModelForm error handling,
 * and a clear success banner.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ImagePlus, PlusCircle } from 'lucide-react';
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

export default function AddItemPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [listingType, setListingType] = useState('Sell');
  const [price, setPrice] = useState('');
  const [condition, setCondition] = useState('Like New');
  const [location, setLocation] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdItem, setCreatedItem] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const validateClient = () => {
    const nextErrors = {};
    if (title.trim().length < 3) {
      nextErrors.title = 'Item title must be at least 3 characters.';
    }
    if (description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (location.trim().length < 2) {
      nextErrors.location = 'Please enter a pickup city or neighborhood.';
    }
    if (listingType === 'Sell') {
      const numericPrice = Number(price);
      if (!price || Number.isNaN(numericPrice) || numericPrice <= 0) {
        nextErrors.price = 'Please enter a valid price greater than 0.';
      }
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setCreatedItem(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setErrors({});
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
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await axiosClient.post('/api/items/add/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setCreatedItem(response.data.item);
      // Reset form fields after successful save
      setTitle('');
      setDescription('');
      setPrice('');
      setLocation('');
      setImageFile(null);
      setImagePreview('');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        for (const [field, messages] of Object.entries(data.errors)) {
          mapped[field] = Array.isArray(messages) ? messages[0] : String(messages);
        }
        setErrors(mapped);
      }
      setGeneralError(data?.error || 'Could not publish your listing. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-shell">
      <div className="item-form-card">
        <div className="item-form-head">
          <span className="section-eyebrow">Share With the Community</span>
          <h1>List an Item for Reuse</h1>
          <p>
            Give your item a second life by selling, donating, or exchanging it locally.
          </p>
        </div>

        {createdItem && (
          <div className="feedback-banner feedback-success success-box">
            <div className="success-box-main">
              <CheckCircle2 size={20} />
              <span>
                <strong>Success!</strong> &ldquo;{createdItem.title}&rdquo; has been saved
                and published.
              </span>
            </div>
            <div className="success-box-links">
              <Link to={`/items/${createdItem.id}`} className="btn btn-primary btn-sm">
                View Listing
              </Link>
              <Link to="/my-listings" className="btn btn-secondary btn-sm">
                Go to My Listings
              </Link>
            </div>
          </div>
        )}

        {generalError && <div className="feedback-banner feedback-error">{generalError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field form-field-full">
              <label htmlFor="item-title">Item Title *</label>
              <input
                id="item-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Wooden Study Desk or Vintage Jacket"
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="item-category">Category *</label>
              <select
                id="item-category"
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
              <label htmlFor="item-condition">Item Condition *</label>
              <select
                id="item-condition"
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
              <label htmlFor="item-type">Listing Type *</label>
              <select
                id="item-type"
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
              <label htmlFor="item-price">
                Price (₹) {listingType === 'Sell' ? '*' : '(Not required)'}
              </label>
              <input
                id="item-price"
                type="number"
                step="1"
                min="0"
                disabled={listingType !== 'Sell'}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={listingType === 'Sell' ? 'e.g., 1500' : 'Free / Exchange'}
              />
              {errors.price && <span className="field-error">{errors.price}</span>}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="item-location">Location *</label>
              <input
                id="item-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Indiranagar, Bengaluru or Powai, Mumbai"
              />
              {errors.location && <span className="field-error">{errors.location}</span>}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="item-description">Description *</label>
              <textarea
                id="item-description"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe item condition, dimensions, age, or what you would like to exchange for..."
              />
              {errors.description && (
                <span className="field-error">{errors.description}</span>
              )}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="item-image">Product Image</label>
              <label htmlFor="item-image" className="upload-dropzone">
                <input
                  id="item-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {imagePreview ? (
                  <div className="upload-preview">
                    <img src={imagePreview} alt="Preview" />
                    <span>Click to choose a different photo</span>
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <ImagePlus size={28} />
                    <strong>Upload a product photo</strong>
                    <span>PNG, JPG, or WEBP recommended</span>
                  </div>
                )}
              </label>
              {errors.image && <span className="field-error">{errors.image}</span>}
            </div>
          </div>

          <div className="item-form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <PlusCircle size={18} />
              {submitting ? 'Publishing...' : 'Publish Listing'}
            </button>
            <Link to="/explore" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
