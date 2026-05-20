// src/pages/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useOuvrages } from '../hooks/useOuvrages';
import { createOuvrage, updateOuvrage, deleteOuvrage, getCommandes } from '../services/api';
import AlertMessage from '../components/ui/AlertMessage';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const EMPTY_FORM = {
  titre: '', auteur: '', prix: '', stock: '',
  description: '', categorie: '', isbn: '', image: '',
};

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { ouvrages, loading, error, refetch } = useOuvrages();

  const [activeTab,  setActiveTab]  = useState('ouvrages');
  const [commandes,  setCommandes]  = useState([]);
  const [cmdLoading, setCmdLoading] = useState(false);

  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null); // null = création, sinon objet ouvrage
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [saving,  setSaving]  = useState(false);
  const [alert,   setAlert]   = useState({ type: '', msg: '' });

  // ── Charger les commandes quand l'onglet est actif ──
  useEffect(() => {
    if (activeTab !== 'commandes') return;
    setCmdLoading(true);
    getCommandes()
      .then(({ data }) => setCommandes(Array.isArray(data) ? data : data.commandes ?? []))
      .catch(() => setCommandes([]))
      .finally(() => setCmdLoading(false));
  }, [activeTab]);

  // ── Formulaire ──
  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setAlert({ type: '', msg: '' });
    setModal(true);
  };

  const openEdit = (ouvrage) => {
    setEditing(ouvrage);
    setForm({
      titre:       ouvrage.titre       || '',
      auteur:      ouvrage.auteur      || '',
      prix:        ouvrage.prix        ?? '',
      stock:       ouvrage.stock       ?? '',
      description: ouvrage.description || '',
      categorie:   ouvrage.categorie   || '',
      isbn:        ouvrage.isbn        || '',
      image:       ouvrage.image       || '',
    });
    setAlert({ type: '', msg: '' });
    setModal(true);
  };

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    setAlert({ type: '', msg: '' });

    const payload = {
      ...form,
      prix:  parseFloat(form.prix)  || 0,
      stock: parseInt(form.stock, 10) || 0,
    };

    try {
      if (editing) {
        await updateOuvrage(editing.id, payload);
        setAlert({ type: 'success', msg: 'Livre modifié avec succès.' });
      } else {
        await createOuvrage(payload);
        setAlert({ type: 'success', msg: 'Livre créé avec succès.' });
      }
      refetch();
      setTimeout(() => { setModal(false); setAlert({ type: '', msg: '' }); }, 1200);
    } catch (err) {
      setAlert({ type: 'danger', msg: err.friendlyMessage || 'Erreur lors de la sauvegarde.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ouvrage) => {
    if (!window.confirm(`Supprimer « ${ouvrage.titre} » ? Cette action est irréversible.`)) return;
    try {
      await deleteOuvrage(ouvrage.id);
      refetch();
    } catch (err) {
      alert(err.friendlyMessage || 'Impossible de supprimer ce livre.');
    }
  };

  // ── Rendu ──
  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <nav
        className="bg-dark text-white d-flex flex-column p-3"
        style={{ width: 220, flexShrink: 0 }}
        aria-label="Menu administrateur"
      >
        <div className="mb-4">
          <p className="fw-bold text-warning mb-0">📚 Admin</p>
          <p className="small text-muted">{user?.email}</p>
        </div>

        <ul className="nav nav-pills flex-column gap-1 mb-auto">
          {[
            { key: 'ouvrages',  label: '📖 Ouvrages'  },
            { key: 'commandes', label: '📦 Commandes'  },
          ].map(({ key, label }) => (
            <li key={key} className="nav-item">
              <button
                className={`nav-link text-start w-100 ${activeTab === key ? 'active bg-warning text-dark' : 'text-white'}`}
                onClick={() => setActiveTab(key)}
                aria-current={activeTab === key ? 'page' : undefined}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>

        <button className="btn btn-outline-danger btn-sm mt-auto" onClick={logout}>
          Déconnexion
        </button>
      </nav>

      {/* Contenu principal */}
      <main className="flex-grow-1 bg-light p-4" aria-label="Contenu du tableau de bord">

        {/* ──── Onglet Ouvrages ──── */}
        {activeTab === 'ouvrages' && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <h1 className="h4 fw-bold mb-0">Gestion des ouvrages</h1>
              <button className="btn btn-warning fw-bold" onClick={openCreate}>
                + Ajouter un livre
              </button>
            </div>

            <AlertMessage type="danger" message={error} />
            {loading ? <LoadingSpinner /> : (
              <div className="card border-0 shadow-sm overflow-hidden">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-dark">
                      <tr>
                        <th scope="col">Titre</th>
                        <th scope="col">Auteur</th>
                        <th scope="col">Prix</th>
                        <th scope="col">Stock</th>
                        <th scope="col">Catégorie</th>
                        <th scope="col" className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ouvrages.length === 0 ? (
                        <tr><td colSpan={6} className="text-center text-muted py-4">Aucun livre enregistré</td></tr>
                      ) : ouvrages.map(o => (
                        <tr key={o.id}>
                          <td className="fw-semibold">{o.titre}</td>
                          <td className="text-muted small">{o.auteur}</td>
                          <td className="text-warning fw-bold">{o.prix?.toFixed(2)} $</td>
                          <td>
                            <span className={`badge ${o.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
                              {o.stock}
                            </span>
                          </td>
                          <td className="small">{o.categorie_nom || '—'}</td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => openEdit(o)}
                              aria-label={`Modifier ${o.titre}`}
                            >
                              Modifier
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(o)}
                              aria-label={`Supprimer ${o.titre}`}
                            >
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* ──── Onglet Commandes ──── */}
        {activeTab === 'commandes' && (
          <>
            <h1 className="h4 fw-bold mb-4">Commandes</h1>
            {cmdLoading ? <LoadingSpinner /> : (
              <div className="card border-0 shadow-sm overflow-hidden">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-dark">
                      <tr>
                        <th>#</th>
                        <th>Client</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commandes.length === 0 ? (
                        <tr><td colSpan={5} className="text-center text-muted py-4">Aucune commande</td></tr>
                      ) : commandes.map(c => (
                        <tr key={c.id}>
                          <td className="fw-bold">#{c.id}</td>
                          <td>{c.client_id ? c.client_id : '—'}</td>
                          <td className="text-warning fw-bold">{parseFloat(c.total)?.toFixed(2)} $</td>
                          <td>
                            <span className={`badge bg-${
                              c.statut === 'livrée' ? 'success' :
                              c.statut === 'annulée' ? 'danger' : 'warning text-dark'
                            }`}>
                              {c.statut}
                            </span>
                          </td>
                          <td className="small text-muted">
                            {c.date_commande ? new Date(c.date_commande).toLocaleDateString('fr-CA') : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* ──── Modal Créer/Modifier ──── */}
      {modal && (
        <div
          className="modal d-block"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header bg-dark text-white">
                <h2 className="modal-title h5" id="modal-title">
                  {editing ? `Modifier : ${editing.titre}` : 'Ajouter un livre'}
                </h2>
                <button className="btn-close btn-close-white" onClick={() => setModal(false)} aria-label="Fermer" />
              </div>

              <div className="modal-body">
                <AlertMessage type={alert.type} message={alert.msg} />

                <form id="ouvrage-form" onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    {[
                      { name: 'titre',    label: 'Titre *',        required: true,  col: 12 },
                      { name: 'auteur',   label: 'Auteur',         required: false, col: 6  },
                      { name: 'categorie',label: 'Catégorie',      required: false, col: 6  },
                      { name: 'prix',     label: 'Prix ($) *',     required: true,  col: 6, type: 'number' },
                      { name: 'stock',    label: 'Stock *',        required: true,  col: 6, type: 'number' },
                      { name: 'isbn',     label: 'ISBN',           required: false, col: 6  },
                     { name: 'image', label: "URL de l'image", required: false, col: 6 },
                    ].map(({ name, label, required, col, type = 'text' }) => (
                      <div key={name} className={`col-${col}`}>
                        <label htmlFor={`f-${name}`} className="form-label fw-semibold small">{label}</label>
                        <input
                          id={`f-${name}`}
                          type={type}
                          name={name}
                          className="form-control"
                          value={form[name]}
                          onChange={handleChange}
                          required={required}
                          min={type === 'number' ? 0 : undefined}
                          step={name === 'prix' ? '0.01' : undefined}
                        />
                      </div>
                    ))}
                    <div className="col-12">
                      <label htmlFor="f-description" className="form-label fw-semibold small">Description</label>
                      <textarea
                        id="f-description"
                        name="description"
                        className="form-control"
                        rows={3}
                        value={form.description}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </form>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setModal(false)}>
                  Annuler
                </button>
                <button
                  type="submit"
                  form="ouvrage-form"
                  className="btn btn-warning fw-bold"
                  disabled={saving}
                >
                  {saving ? <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Sauvegarde…</> : 'Sauvegarder'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
