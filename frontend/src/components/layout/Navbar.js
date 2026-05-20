// src/components/layout/Navbar.js
import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { totalItems, toggleCart } = useCart();
  const { user, isAdmin, logout }  = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
      <div className="container">
        {/* Logo */}
        <Link className="navbar-brand fw-bold fs-4" to="/">
          📚 <span className="text-warning">Livres</span>Gourmands
        </Link>

        {/* Toggler mobile */}
        <button
          className="navbar-toggler"
          type="button"
          aria-label="Ouvrir le menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        {/* Menu principal */}
        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>Accueil</NavLink>
            </li>
            <li className="nav-item dropdown">
              <a className="nav-link dropdown-toggle" href="#" role="button"
                 data-bs-toggle="dropdown" aria-expanded="false">
                Catégories
              </a>
              <ul className="dropdown-menu dropdown-menu-dark">
                {['Cuisine française','Pâtisserie','Cuisine du monde','Végétarien','Enfants'].map(cat => (
                  <li key={cat}>
                    <Link className="dropdown-item" to={`/?categorie=${encodeURIComponent(cat)}`}>
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            {isAdmin && (
              <li className="nav-item">
                <NavLink className="nav-link text-warning" to="/admin">Dashboard</NavLink>
              </li>
            )}
          </ul>

          {/* Panier + Auth */}
          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-outline-warning position-relative"
              onClick={toggleCart}
              aria-label={`Panier, ${totalItems} article${totalItems !== 1 ? 's' : ''}`}
            >
              🛒
              {totalItems > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            {user ? (
              <div className="dropdown">
                <button className="btn btn-outline-light dropdown-toggle" data-bs-toggle="dropdown">
                  👤 {user.prenom || user.email}
                </button>
                <ul className="dropdown-menu dropdown-menu-end dropdown-menu-dark">
                  {isAdmin && (
                    <li><Link className="dropdown-item" to="/admin">Dashboard admin</Link></li>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      Déconnexion
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <Link className="btn btn-outline-light" to="/login">Connexion</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
