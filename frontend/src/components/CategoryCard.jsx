/**
 * frontend/src/components/CategoryCard.jsx
 * Purpose: Clickable category card linking directly to the Explore page
 * pre-filtered by the selected category.
 */

import { Link } from 'react-router-dom';
import {
  Armchair,
  BookOpen,
  Cpu,
  Flower2,
  LampFloor,
  Shirt,
} from 'lucide-react';
import './CategoryCard.css';

const CATEGORY_ICONS = {
  Electronics: Cpu,
  'Clothes & Fashion': Shirt,
  Furniture: Armchair,
  Books: BookOpen,
  'Home Appliances': LampFloor,
  Others: Flower2,
};

export default function CategoryCard({ name, count }) {
  const Icon = CATEGORY_ICONS[name] || Flower2;

  return (
    <Link
      to={`/explore?category=${encodeURIComponent(name)}`}
      className="category-card"
    >
      <div className="category-icon-wrap">
        <Icon size={24} />
      </div>
      <div className="category-info">
        <h3>{name}</h3>
        <span>
          {count} {count === 1 ? 'item' : 'items'} available
        </span>
      </div>
    </Link>
  );
}
