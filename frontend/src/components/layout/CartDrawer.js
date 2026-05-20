// src/components/layout/CartDrawer.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

export default function CartDrawer() {
  const { items, isOpen, totalItems, totalPrice, removeFromCart, updateQty, clearCart, closeCart } = useCart();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1040 }}
          onClick={closeCart}
          aria-hidden="true"
        />
      )}

      {/* Panneau */}
      <div
        className="position-fixed top-0 end-0 h-100 bg-white shadow-lg d-flex flex-column"
        style={{
          zIndex: 1045,
          width: '380px',
          maxWidth: '100vw',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
        }}
        role="dialog"
        aria-label="Panier d'achat"
        aria-modal="true"
      >
        {/* En-tête */}
        <div className="d-flex justify-content-between align-items-center p-3 border-bottom bg-dark text-white">
          <h2 className="h5 mb-0">🛒 Panier ({totalItems})</h2>
          <button className="btn-close btn-close-white" onClick={closeCart} aria-label="Fermer le panier" />
        </div>

        {/* Articles */}
        <div className="flex-grow-1 overflow-auto p-3">
          {items.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <p className="fs-1">📦</p>
              <p>Votre panier est vide</p>
              <button className="btn btn-warning mt-2" onClick={closeCart}>
                Continuer les achats
              </button>
            </div>
          ) : (
            <ul className="list-unstyled mb-0">
              {items.map(item => (
                <li key={item.id} className="d-flex gap-3 py-3 border-bottom align-items-start">
                  {/* Image */}
                  <img
                    src={item.image || '/placeholder-book.jpg'}
                    alt={item.titre}
                    className="rounded"
                    style={{ width: 64, height: 80, objectFit: 'cover', flexShrink: 0 }}
                  />

                  {/* Détails */}
                  <div className="flex-grow-1 min-width-0">
                    <p className="mb-1 fw-semibold text-truncate small">{item.titre}</p>
                    <p className="mb-2 text-warning fw-bold">{(item.prix * item.quantite).toFixed(2)} $</p>

                    {/* Contrôle quantité */}
                    <div className="d-flex align-items-center gap-2">
                      <button
                        className="btn btn-outline-secondary btn-sm px-2"
                        onClick={() => updateQty(item.id, item.quantite - 1)}
                        aria-label="Diminuer la quantité"
                      >−</button>
                      <span className="fw-bold" aria-live="polite">{item.quantite}</span>
                      <button
                        className="btn btn-outline-secondary btn-sm px-2"
                        onClick={() => updateQty(item.id, item.quantite + 1)}
                        disabled={item.quantite >= (item.stock ?? 99)}
                        aria-label="Augmenter la quantité"
                      >+</button>
                    </div>
                  </div>

                  {/* Supprimer */}
                  <button
                    className="btn btn-link text-danger p-0"
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Retirer ${item.titre} du panier`}
                  >✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Pied */}
        {items.length > 0 && (
          <div className="p-3 border-top bg-light">
            <div className="d-flex justify-content-between fw-bold mb-3 fs-5">
              <span>Total</span>
              <span className="text-warning">{totalPrice.toFixed(2)} $</span>
            </div>
            <Link
              to="/panier"
              className="btn btn-warning w-100 mb-2 fw-bold"
              onClick={closeCart}
            >
              Voir le panier
            </Link>
            <button
              className="btn btn-outline-secondary w-100 btn-sm"
              onClick={clearCart}
            >
              Vider le panier
            </button>
          </div>
        )}
      </div>
    </>
  );
}
