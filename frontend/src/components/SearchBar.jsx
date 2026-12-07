/**
 * frontend/src/components/SearchBar.jsx
 * Purpose: Reusable search input component with clear action for filtering products.
 */

import { Search, X } from 'lucide-react';
import './SearchBar.css';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search by item name, description, or location...',
}) {
  return (
    <div className="searchbar-box">
      <Search size={18} className="searchbar-icon" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search marketplace items"
      />
      {value && (
        <button
          type="button"
          className="searchbar-clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
