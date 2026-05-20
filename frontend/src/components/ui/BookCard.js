// src/components/ui/BookCard.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

export default function BookCard({ ouvrage }) {
  const { addToCart, isInCart } = useCart();
if (!ouvrage) return null;
  const {
    id,
    titre = 'Titre inconnu',
    auteur = '',
    prix = 0,
    image = null,
    stock = 0,
    categorie = ouvrage.categorie_nom || '',
    note_moy = null,
  } = ouvrage;

  const enStock = Number(stock) > 0;

  // 🔥 SAFE PRICE (évite crash .toFixed)
  const prixSafe = Number(prix || 0);

  const handleAdd = (e) => {
    e.preventDefault();
    addToCart({
      id,
      titre,
      prix: prixSafe,
      image,
      stock,
    });
  };

  return (
    <article className="card h-100 shadow-sm border-0 book-card position-relative">

      {/* IMAGE */}
      <Link
        to={`/produit/${id}`}
        className="overflow-hidden d-block"
        style={{ height: 220 }}
      >
        <img
          src={`https://placehold.co/300x400?text=${encodeURIComponent(titre)}`}
          alt={`Couverture : ${titre}`}
          className="card-img-top w-100 h-100"
          style={{ objectFit: 'cover', transition: 'transform .3s' }}
          loading="lazy"
        />
      </Link>

      {/* BADGE STOCK */}
      {!enStock && (
        <span className="badge bg-secondary position-absolute top-0 end-0 m-2">
          Épuisé
        </span>
      )}

      <div className="card-body d-flex flex-column">

        {/* CATEGORIE */}
        {categorie && (
          <span className="badge bg-warning text-dark mb-1 align-self-start small">
            {categorie}
          </span>
        )}

        {/* TITRE */}
        <h3 className="card-title fs-6 fw-semibold mb-1 line-clamp-2">
          <Link
            to={`/produit/${id}`}
            className="text-decoration-none text-dark stretched-link"
          >
            {titre}
          </Link>
        </h3>

        {/* AUTEUR */}
        {auteur && (
          <p className="card-text text-muted small mb-1">
            {auteur}
          </p>
        )}

        {/* NOTE */}
        {note_moy !== null && (
          <p className="card-text small mb-2" aria-label={`Note : ${note_moy} sur 5`}>
            {'★'.repeat(Math.round(note_moy))}
            {'☆'.repeat(5 - Math.round(note_moy))}
            <span className="text-muted ms-1">
              ({Number(note_moy).toFixed(1)})
            </span>
          </p>
        )}

        {/* PRIX + BUTTON */}
        <div className="mt-auto d-flex justify-content-between align-items-center">

          <span className="fw-bold fs-5 text-warning">
            {prixSafe.toFixed(2)} $
          </span>

          <button
            className={`btn btn-sm ${isInCart(id) ? 'btn-success' : 'btn-outline-warning'}`}
            onClick={handleAdd}
            disabled={!enStock}
            aria-label={enStock ? `Ajouter ${titre} au panier` : `${titre} est épuisé`}
            style={{ position: 'relative', zIndex: 1 }}
          >
            {isInCart(id) ? '✓ Ajouté' : enStock ? '+ Panier' : 'Épuisé'}
          </button>

        </div>
      </div>
    </article>
  );
}