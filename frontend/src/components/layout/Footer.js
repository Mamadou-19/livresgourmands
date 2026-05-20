// src/components/layout/Footer.js
import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light py-5 mt-5" role="contentinfo">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h2 className="h5 fw-bold text-warning">📚 LivresGourmands</h2>
            <p className="text-muted small">
              Votre librairie spécialisée en livres de cuisine et gastronomie.
              Des recettes pour tous les goûts et tous les niveaux.
            </p>
          </div>
          <div className="col-md-4">
            <h3 className="h6 fw-bold mb-3">Navigation</h3>
            <ul className="list-unstyled">
              {[['/', 'Accueil'], ['/panier', 'Mon panier'], ['/login', 'Connexion']].map(([to, label]) => (
                <li key={to}><Link to={to} className="text-muted text-decoration-none small">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div className="col-md-4">
            <h3 className="h6 fw-bold mb-3">Catégories</h3>
            <ul className="list-unstyled">
              {['Cuisine française', 'Pâtisserie', 'Cuisine du monde', 'Végétarien'].map(cat => (
                <li key={cat}>
                  <Link to={`/?categorie=${encodeURIComponent(cat)}`} className="text-muted text-decoration-none small">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <hr className="border-secondary mt-4" />
        <p className="text-center text-muted small mb-0">
          © {new Date().getFullYear()} LivresGourmands — Projet scolaire 420-WA6-AG
        </p>
      </div>
    </footer>
  );
}
