/**
 * frontend/src/components/ProductCard.jsx
 * Purpose: Reusable product card displaying item image, title, category,
 * condition, location, listing type badge, conditional price, and View Details button.
 */

import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Package } from 'lucide-react';
import './ProductCard.css';

export default function ProductCard({ item }) {
  const typeClass =
    item.listing_type === 'Sell'
      ? 'badge-sell'
      : item.listing_type === 'Donate'
      ? 'badge-donate'
      : 'badge-exchange';

  return (
    <article className="product-card">
      <Link to={`/items/${item.id}`} className="product-card-media">
        {item.image_url ? (
          <img src={item.image_url} alt={item.title} loading="lazy" />
        ) : (
          <div className="product-card-placeholder">
            <Package size={36} />
            <span>No Photo</span>
          </div>
        )}
        <span className={`badge product-type-badge ${typeClass}`}>
          {item.listing_type}
        </span>
      </Link>

      <div className="product-card-body">
        <div className="product-card-meta">
          <span className="product-category">{item.category}</span>
          <span className="badge badge-neutral">{item.condition}</span>
        </div>

        <Link to={`/items/${item.id}`}>
          <h3 className="product-title">{item.title}</h3>
        </Link>

        <p className="product-location">
          <MapPin size={14} />
          <span>{item.location}</span>
        </p>

        <div className="product-card-footer">
          <div className="product-price">
            {item.listing_type === 'Sell' && item.price !== null ? (
              <span>
                ₹{Number(item.price).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </span>
            ) : item.listing_type === 'Donate' ? (
              <span className="free-label">Free Donation</span>
            ) : (
              <span className="free-label">Open to Swap</span>
            )}
          </div>

          <Link to={`/items/${item.id}`} className="product-details-btn">
            View Details
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
