// src/pages/CartPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, totalItems, totalPrice, updateQty, removeFromCart, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <main className="container py-5 text-center" style={{ minHeight: '60vh' }}>
        <p className="display-1">🛒</p>
        <h1 className="h3 fw-bold mb-3">Votre panier est vide</h1>
        <p className="text-muted mb-4">Ajoutez des livres depuis notre catalogue pour commencer vos achats.</p>
        <Link to="/" className="btn btn-warning btn-lg fw-bold">
          Découvrir nos livres
        </Link>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1 className="h3 fw-bold mb-0">
          Mon panier <span className="badge bg-warning text-dark">{totalItems}</span>
        </h1>
        <button className="btn btn-outline-danger btn-sm" onClick={clearCart}>
          Vider le panier
        </button>
      </div>

      <div className="row g-4">
        {/* ── Liste des articles ── */}
        <div className="col-lg-8">
          <ul className="list-unstyled" aria-label="Articles dans le panier">
            {items.map(item => (
              <li key={item.id} className="card border-0 shadow-sm mb-3 p-3">
                <div className="d-flex gap-3 align-items-start">
                  {/* Image */}
                  <Link to={`/produit/${item.id}`}>
                    <img
                      src={item.image || '/placeholder-book.jpg'}
                      alt={`Couverture de ${item.titre}`}
                      className="rounded"
                      style={{ width: 80, height: 100, objectFit: 'cover', flexShrink: 0 }}
                    />
                  </Link>

                  {/* Détails */}
                  <div className="flex-grow-1">
                    <Link to={`/produit/${item.id}`} className="fw-semibold text-dark text-decoration-none">
                      {item.titre}
                    </Link>
                    <p className="text-muted small mb-2">Prix unitaire : {item.prix.toFixed(2)} $</p>

                    {/* Quantité */}
                    <div className="d-flex align-items-center gap-2">
                      <label className="visually-hidden" htmlFor={`qty-${item.id}`}>
                        Quantité pour {item.titre}
                      </label>
                      <button
                        className="btn btn-outline-secondary btn-sm px-2"
                        onClick={() => updateQty(item.id, item.quantite - 1)}
                        aria-label="Diminuer"
                      >−</button>
                      <input
                        id={`qty-${item.id}`}
                        type="number"
                        className="form-control form-control-sm text-center"
                        style={{ width: 60 }}
                        value={item.quantite}
                        min={1}
                        max={item.stock ?? 99}
                        onChange={e => updateQty(item.id, parseInt(e.target.value, 10) || 1)}
                        aria-live="polite"
                      />
                      <button
                        className="btn btn-outline-secondary btn-sm px-2"
                        onClick={() => updateQty(item.id, item.quantite + 1)}
                        disabled={item.quantite >= (item.stock ?? 99)}
                        aria-label="Augmenter"
                      >+</button>
                    </div>
                  </div>

                  {/* Sous-total + Supprimer */}
                  <div className="text-end d-flex flex-column align-items-end gap-2">
                    <span className="fw-bold fs-5 text-warning">
                      {(item.prix * item.quantite).toFixed(2)} $
                    </span>
                    <button
                      className="btn btn-link text-danger p-0 small"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Supprimer ${item.titre}`}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/" className="btn btn-outline-secondary">← Continuer les achats</Link>
        </div>

        {/* ── Résumé commande ── */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 sticky-top" style={{ top: 80 }}>
            <h2 className="h5 fw-bold mb-3">Résumé de la commande</h2>
            <ul className="list-unstyled">
              {items.map(item => (
                <li key={item.id} className="d-flex justify-content-between mb-1 small">
                  <span className="text-truncate me-2" style={{ maxWidth: 160 }}>{item.titre} ×{item.quantite}</span>
                  <span>{(item.prix * item.quantite).toFixed(2)} $</span>
                </li>
              ))}
            </ul>
            <hr />
            <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
              <span>Total</span>
              <span className="text-warning">{totalPrice.toFixed(2)} $</span>
            </div>
            <button className="btn btn-warning w-100 fw-bold btn-lg" disabled title="Fonctionnalité à venir">
              Passer la commande
            </button>
            <p className="text-muted small text-center mt-2">Paiement sécurisé</p>
          </div>
        </div>
      </div>
    </main>
  );
}
