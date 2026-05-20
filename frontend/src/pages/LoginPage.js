// src/pages/LoginPage.js
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/ui/AlertMessage';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = location.state?.from?.pathname || '/';

  const [form,    setForm]    = useState({ email: '', mot_de_passe: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(form);
      navigate(data.user?.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || 'Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container py-5 d-flex justify-content-center align-items-center" style={{ minHeight: '70vh' }}>
      <div className="card border-0 shadow-sm p-4 w-100" style={{ maxWidth: 420 }}>
        <div className="text-center mb-4">
          <h1 className="h3 fw-bold">📚 Connexion</h1>
          <p className="text-muted small">Accédez à votre compte LivresGourmands</p>
        </div>

        <AlertMessage type="danger" message={error} dismissible onClose={() => setError('')} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="email" className="form-label fw-semibold">Adresse email</label>
            <input
              id="email"
              type="email"
              name="email"
              className="form-control"
              placeholder="vous@exemple.com"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="mot_de_passe" className="form-label fw-semibold">Mot de passe</label>
            <input
              id="mot_de_passe"
              type="password"
              name="mot_de_passe"
              className="form-control"
              placeholder="Votre mot de passe"
              value={form.mot_de_passe}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-warning w-100 fw-bold btn-lg"
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Connexion…</>
            ) : 'Se connecter'}
          </button>
        </form>

        <p className="text-center text-muted small mt-4 mb-0">
          Pas encore de compte ? <Link to="/">Parcourir le catalogue</Link>
        </p>
      </div>
    </main>
  );
}
