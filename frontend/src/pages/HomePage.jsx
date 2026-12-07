/**
 * frontend/src/pages/HomePage.jsx
 * Purpose: Landing page for ReuseHub featuring hero section, 6 featured categories,
 * recently listed items, 3-step How It Works guide, and environmental impact metrics.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Leaf,
  MessageSquareHeart,
  Recycle,
  Repeat,
  Sprout,
} from 'lucide-react';
import axiosClient from '../api/axiosClient';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import './HomePage.css';

const FALLBACK_CATEGORIES = [
  { name: 'Electronics', count: 0 },
  { name: 'Clothes & Fashion', count: 0 },
  { name: 'Furniture', count: 0 },
  { name: 'Books', count: 0 },
  { name: 'Home Appliances', count: 0 },
  { name: 'Others', count: 0 },
];

export default function HomePage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [recentItems, setRecentItems] = useState([]);
  const [impact, setImpact] = useState({
    active_listings: 0,
    items_rehomed: 0,
    waste_saved_kg: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchHomeData() {
      try {
        const response = await axiosClient.get('/api/home/');
        if (!isMounted) return;
        setCategories(response.data.categories || FALLBACK_CATEGORIES);
        setRecentItems(response.data.recent_items || []);
        setImpact(response.data.impact || {});
      } catch {
        // Keep graceful defaults if backend is offline
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchHomeData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="hero-pill">
              <Sprout size={15} />
              Community Reuse, Recycle &amp; Exchange
            </span>
            <h1>Give Your Unused Things a Second Life.</h1>
            <p className="hero-subtitle">
              ReuseHub connects neighbors and students to sell, donate, or exchange
              quality pre-loved goods—saving money while keeping everyday items out of
              landfills.
            </p>
            <div className="hero-actions">
              <Link to="/explore" className="btn btn-primary">
                Explore Items
                <ArrowRight size={17} />
              </Link>
              <Link to="/add-item" className="btn btn-secondary">
                List an Item
              </Link>
            </div>
            <div className="hero-trust-row">
              <span><strong>3 ways</strong> to share: Sell, Donate, Exchange</span>
              <span>•</span>
              <span><strong>Zero</strong> middleman fees</span>
            </div>
          </div>

          <div className="hero-showcase">
            <div className="showcase-card showcase-main">
              <div className="showcase-icon">
                <Recycle size={28} />
              </div>
              <h3>Circular Living Made Simple</h3>
              <p>
                Every item passed on extends its useful life and avoids unnecessary
                manufacturing emissions.
              </p>
              <div className="showcase-metrics">
                <div>
                  <strong>{impact.active_listings ?? 0}</strong>
                  <span>Active Listings</span>
                </div>
                <div>
                  <strong>{impact.waste_saved_kg ?? 0} kg</strong>
                  <span>Est. Waste Diverted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section id="categories" className="home-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Browse by Category</span>
              <h2>Featured Categories</h2>
            </div>
            <Link to="/explore" className="section-link">
              View all items <ArrowRight size={16} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((category) => (
              <CategoryCard
                key={category.name}
                name={category.name}
                count={category.count}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Listed Items */}
      <section className="home-section home-section-tinted">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Fresh From the Community</span>
              <h2>Recently Listed Items</h2>
            </div>
            <Link to="/explore" className="section-link">
              Explore marketplace <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="state-card">
              <p>Loading recently listed items...</p>
            </div>
          ) : recentItems.length > 0 ? (
            <div className="products-grid">
              {recentItems.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="state-card">
              <h3>No listings available yet</h3>
              <p>Be the first community member to give an item a second life.</p>
              <Link to="/add-item" className="btn btn-primary">
                List an Item
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="home-section">
        <div className="container">
          <div className="section-centered-head">
            <span className="section-eyebrow">Three Simple Steps</span>
            <h2>How It Works</h2>
            <p>Turn clutter into community value in just a few minutes.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-num">01</div>
              <div className="step-icon">
                <Camera size={24} />
              </div>
              <h3>List an item for reuse.</h3>
              <p>
                Snap a clear photo, describe its condition, and choose whether you want
                to sell, donate, or exchange.
              </p>
            </div>

            <div className="step-card">
              <div className="step-num">02</div>
              <div className="step-icon">
                <MessageSquareHeart size={24} />
              </div>
              <h3>Connect with interested people.</h3>
              <p>
                Interested neighbors reach out through our private inquiry form—keeping
                your personal email and phone safe.
              </p>
            </div>

            <div className="step-card">
              <div className="step-num">03</div>
              <div className="step-icon">
                <Repeat size={24} />
              </div>
              <h3>Sell, donate or exchange.</h3>
              <p>
                Meet locally for pickup, complete the swap or sale, and mark your listing
                as unavailable when done.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Environmental Impact */}
      <section className="impact-section">
        <div className="container impact-card">
          <div className="impact-text">
            <span className="impact-badge">
              <Leaf size={15} />
              Our Sustainability Impact
            </span>
            <h2>Small Everyday Exchanges Create Measurable Change</h2>
            <p>
              Reusing existing electronics, furniture, books, and clothing reduces raw
              material extraction, packaging waste, and carbon emissions across our
              community.
            </p>
            <Link to="/about" className="btn btn-secondary">
              Read Our Story
            </Link>
          </div>

          <div className="impact-stats-grid">
            <div className="impact-stat">
              <strong>{impact.active_listings ?? 0}+</strong>
              <span>Items Ready for Reuse</span>
            </div>
            <div className="impact-stat">
              <strong>{impact.items_rehomed ?? 0}</strong>
              <span>Donations &amp; Exchanges</span>
            </div>
            <div className="impact-stat">
              <strong>{impact.waste_saved_kg ?? 0} kg</strong>
              <span>Estimated CO₂e &amp; Waste Avoided</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
