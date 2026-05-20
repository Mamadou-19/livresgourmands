// src/pages/ProductPage.js
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useOuvrage } from '../hooks/useOuvrages';
import { useCart } from '../context/CartContext';
import AlertMessage from '../components/ui/AlertMessage';
import LoadingSpinner from '../components/ui/LoadingSpinner';
 
export default function ProductPage() {
  const { id } = useParams();
  const { ouvrage, loading, error } = useOuvrage(id);
  const { addToCart, isInCart, toggleCart } = useCart();
  const [addedMsg, setAddedMsg] = useState('');
  const [qty, setQty] = useState(1);
 
  if (loading) return <LoadingSpinner fullPage text="Chargement du livre…" />;
  if (error) return (
    <div className="container py-5">
      <AlertMessage type="danger" message={error} />
      <Link to="/" className="btn btn-outline-secondary mt-3">← Retour à l'accueil</Link>
    </div>
  );
  if (!ouvrage) return null;
 
  const {
    titre, auteur, image, stock, description, isbn,
    editeur, annee_publication, avis = [], note_moy
  } = ouvrage;
 
  // ✅ prix et categorie convertis proprement
  const prix = Number(ouvrage.prix || 0);
  const categorie = ouvrage.categorie_nom || ouvrage.categorie || '';
 
  const enStock = Number(stock) > 0;
  const inCart  = isInCart(Number(id));
 
  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      addToCart({ id: Number(id), titre, prix, image, stock });
    }
    setAddedMsg(`${qty > 1 ? `${qty} exemplaires ajoutés` : 'Livre ajouté'} au panier !`);
    setTimeout(() => setAddedMsg(''), 3000);
  };
 
  return (
    <main className="container py-5">
      {/* Fil d'Ariane */}
      <nav aria-label="Fil d'Ariane" className="mb-4">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Accueil</Link></li>
          {categorie && <li className="breadcrumb-item"><Link to={`/?categorie=${categorie}`}>{categorie}</Link></li>}
          <li className="breadcrumb-item active" aria-current="page">{titre}</li>
        </ol>
      </nav>
 
      <div className="row g-5">
        {/* Image */}
        <div className="col-md-4">
          <img
            src={`https://placehold.co/300x400?text=${encodeURIComponent(titre)}`}
            alt={`Couverture de ${titre}`}
            className="img-fluid rounded shadow"
            style={{ maxHeight: 480, objectFit: 'cover', width: '100%' }}
          />
        </div>
 
        {/* Infos produit */}
        <div className="col-md-8">
          {categorie && <span className="badge bg-warning text-dark mb-2">{categorie}</span>}
          <h1 className="h2 fw-bold mb-1">{titre}</h1>
          {auteur    && <p className="text-muted mb-1">par <strong>{auteur}</strong></p>}
          {editeur   && <p className="text-muted small mb-1">Éditeur : {editeur}</p>}
          {annee_publication && <p className="text-muted small mb-1">Année : {annee_publication}</p>}
          {isbn      && <p className="text-muted small mb-3">ISBN : {isbn}</p>}
 
          {/* Note */}
          {note_moy !== null && note_moy !== undefined && (
            <p className="mb-3" aria-label={`Note moyenne : ${note_moy} sur 5`}>
              <span style={{ fontSize: '1.2rem', color: '#f0c040' }}>
                {'★'.repeat(Math.round(note_moy))}{'☆'.repeat(5 - Math.round(note_moy))}
              </span>
              <span className="text-muted ms-2">({avis.length} avis)</span>
            </p>
          )}
 
          {/* ✅ Prix — une seule fois, bien converti */}
          <p className="fs-2 fw-bold text-warning mb-1">{prix.toFixed(2)} $</p>
 
          {/* Stock */}
          <p className={`mb-3 fw-semibold ${enStock ? 'text-success' : 'text-danger'}`}>
            {enStock ? `✓ En stock (${stock} disponibles)` : '✗ Épuisé'}
          </p>
 
          {/* Quantité + Ajouter */}
          {enStock && (
            <div className="d-flex align-items-center gap-3 mb-3 flex-wrap">
              <div className="d-flex align-items-center border rounded overflow-hidden">
                <button
                  className="btn btn-outline-secondary px-3"
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="Diminuer la quantité"
                >−</button>
                <span className="px-3 fw-bold" aria-live="polite">{qty}</span>
                <button
                  className="btn btn-outline-secondary px-3"
                  onClick={() => setQty(q => Math.min(Number(stock), q + 1))}
                  disabled={qty >= Number(stock)}
                  aria-label="Augmenter la quantité"
                >+</button>
              </div>
              <button
                className={`btn btn-lg fw-bold ${inCart ? 'btn-success' : 'btn-warning'}`}
                onClick={handleAdd}
                style={{ minWidth: 200 }}
              >
                {inCart ? '✓ Dans le panier' : '+ Ajouter au panier'}
              </button>
              {inCart && (
                <button className="btn btn-outline-dark" onClick={toggleCart}>
                  Voir le panier
                </button>
              )}
            </div>
          )}
 
          <AlertMessage type="success" message={addedMsg} />
 
          {/* Description */}
          {description && (
            <div className="mt-4">
              <h2 className="h5 fw-bold border-bottom pb-2 mb-3">Description</h2>
              <p className="text-secondary lh-lg">{description}</p>
            </div>
          )}
        </div>
      </div>
 
      {/* Avis */}
      {avis.length > 0 && (
        <section className="mt-5" aria-label="Avis des lecteurs">
          <h2 className="h4 fw-bold border-bottom pb-2 mb-4">Avis des lecteurs ({avis.length})</h2>
          <div className="row g-3">
            {avis.map((a, i) => (
              <div key={i} className="col-md-6">
                <article className="card border-0 shadow-sm p-3">
                  <div className="d-flex justify-content-between mb-1">
                    <strong>{a.prenom || 'Anonyme'}</strong>
                    <span style={{ color: '#f0c040' }}>
                      {'★'.repeat(a.note)}{'☆'.repeat(5 - a.note)}
                    </span>
                  </div>
                  <p className="text-muted" style={{fontSize:'0.75rem'}}>
  {a.date ? new Date(a.date).toLocaleDateString('fr-CA') : ''}
</p>
                </article>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}