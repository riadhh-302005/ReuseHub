/**
 * frontend/src/components/Navbar.jsx
 * Purpose: Reusable responsive top navigation bar for ReuseHub.
 * Displays brand logo, navigation links (Home, Explore Items, Categories, About Us),
 * and dynamic authentication actions (Login/Register vs Add Item, My Listings, Profile, Logout).
 */

import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Leaf, Menu, PlusCircle, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      setMenuOpen(false);
      navigate('/');
    } catch {
      // Ignore logout network error and redirect home
      navigate('/');
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar-wrapper">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-mark">
            <Leaf size={20} />
          </span>
          <span className="logo-text">ReuseHub</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/explore" onClick={closeMenu}>
            Explore Items
          </NavLink>
          <a href="/#categories" onClick={closeMenu}>
            Categories
          </a>
          <NavLink to="/about" onClick={closeMenu}>
            About Us
          </NavLink>

          <div className="navbar-actions">
            {isAuthenticated ? (
              <>
                <Link to="/add-item" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  <PlusCircle size={16} />
                  List Item
                </Link>
                <NavLink to="/my-listings" className="nav-pill-link" onClick={closeMenu}>
                  My Listings
                </NavLink>
                <NavLink to="/profile" className="nav-profile-chip" onClick={closeMenu}>
                  <User size={15} />
                  <span>{user?.first_name || user?.username}</span>
                </NavLink>
                <button type="button" className="nav-logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
