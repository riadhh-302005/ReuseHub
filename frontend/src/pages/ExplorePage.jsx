/**
 * frontend/src/pages/ExplorePage.jsx
 * Purpose: Marketplace browsing page with live search, category filters,
 * listing type filters (Sell, Donate, Exchange), sorting, and an empty state.
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, SlidersHorizontal } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import './ExplorePage.css';

const CATEGORIES = [
  'All',
  'Electronics',
  'Clothes & Fashion',
  'Furniture',
  'Books',
  'Home Appliances',
  'Others',
];

const LISTING_TYPES = ['All', 'Sell', 'Donate', 'Exchange'];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [listingType, setListingType] = useState(
    searchParams.get('listing_type') || 'All'
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Keep category synced if the user navigates here from a footer or category link
  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && paramCat !== category) {
      setCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadItems() {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (category !== 'All') params.category = category;
        if (listingType !== 'All') params.listing_type = listingType;
        if (sortBy) params.sort = sortBy;

        const response = await axiosClient.get('/api/items/', {
          params,
          signal: controller.signal,
        });
        setItems(response.data.items || []);
      } catch (err) {
        if (err.name !== 'CanceledError') {
          setError('Unable to load marketplace items. Please check that Django is running.');
        }
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(loadItems, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category, listingType, sortBy]);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', nextCategory);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setListingType('All');
    setSortBy('newest');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="container page-shell">
      <div className="explore-header">
        <div>
          <span className="section-eyebrow">Browse Marketplace</span>
          <h1>Explore Reusable Items</h1>
          <p>Find affordable electronics, furniture, books, and clothing near you.</p>
        </div>
        <div className="explore-count">
          {!loading && <span>{items.length} {items.length === 1 ? 'item' : 'items'} found</span>}
        </div>
      </div>

      {/* Search & Sort Controls */}
      <div className="explore-toolbar">
        <div className="explore-search-wrap">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <div className="explore-sort-wrap">
          <SlidersHorizontal size={16} />
          <label htmlFor="sort-select">Sort:</label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category & Listing Type Filter Pills */}
      <div className="filters-panel">
        <div className="filter-group">
          <span className="filter-label">Category:</span>
          <div className="filter-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${category === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Listing Type:</span>
          <div className="filter-pills">
            {LISTING_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${listingType === type ? 'active' : ''}`}
                onClick={() => setListingType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="feedback-banner feedback-error">{error}</div>}

      {loading ? (
        <div className="state-card">
          <p>Searching ReuseHub listings...</p>
        </div>
      ) : items.length > 0 ? (
        <div className="explore-grid">
          {items.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="state-card">
          <PackageSearch size={42} color="#2d6a4f" style={{ margin: '0 auto' }} />
          <h3>No matching items found</h3>
          <p>
            Try adjusting your search keywords, switching categories, or clearing the
            active filters.
          </p>
          <button type="button" className="btn btn-primary" onClick={resetFilters}>
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
