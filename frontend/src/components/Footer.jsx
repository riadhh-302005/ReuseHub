/**
 * frontend/src/components/Footer.jsx
 * Purpose: Reusable site footer with brand summary, quick navigation links,
 * and category shortcuts.
 */

import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer-wrapper">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <Link to="/" className="footer-logo">
            <span className="logo-mark">
              <Leaf size={18} />
            </span>
            <span>ReuseHub</span>
          </Link>
          <p className="footer-tagline">
            Give Things a Second Life. A community-driven marketplace to buy, donate,
            and exchange pre-loved items while keeping usable goods out of landfills.
          </p>
        </div>

        <div>
          <h4>Marketplace</h4>
          <ul>
            <li><Link to="/explore">Explore Items</Link></li>
            <li><Link to="/add-item">List an Item</Link></li>
            <li><Link to="/my-listings">My Listings</Link></li>
            <li><Link to="/about">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h4>Popular Categories</h4>
          <ul>
            <li><Link to="/explore?category=Electronics">Electronics</Link></li>
            <li><Link to="/explore?category=Clothes%20%26%20Fashion">Clothes &amp; Fashion</Link></li>
            <li><Link to="/explore?category=Furniture">Furniture</Link></li>
            <li><Link to="/explore?category=Books">Books</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>© {new Date().getFullYear()} ReuseHub. Built with Django &amp; React.</span>
          <span>Circular Living · Zero Waste Mindset</span>
        </div>
      </div>
    </footer>
  );
}
