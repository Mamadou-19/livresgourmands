// src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookCard from '../components/ui/BookCard';
import AlertMessage from '../components/ui/AlertMessage';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useOuvrages } from '../hooks/useOuvrages';

const CATEGORIES = ['Toutes', 'Cuisine française', 'Pâtisserie', 'Cuisine du monde', 'Végétarien', 'Enfants'];

const HERO_SLIDES = [
  { titre: 'Les saveurs de la France',   sous: 'Explorez notre collection de cuisine française',  bg: '#1a1a2e', accent: '#f0c040' },
  { titre: 'L\'art de la pâtisserie',    sous: 'Des recettes gourmandes pour tous les niveaux',    bg: '#2d1b0e', accent: '#e07a1b' },
  { titre: 'Cuisines du monde entier',   sous: 'Voyagez avec nos livres de cuisine internationale', bg: '#0d2137', accent: '#4fc3f7' },
];

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search,    setSearch]    = useState('');
  const [categorie, setCategorie] = useState(searchParams.get('categorie') || '');
  const [slide,     setSlide]     = useState(0);
  const [query,     setQuery]     = useState({ search: '', categorie: '' });

  // Avancer le carrousel toutes les 5 secondes
  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const { ouvrages, loading, error } = useOuvrages(query);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery({ search, categorie });
    setSearchParams(categorie ? { categorie } : {});
  };

  const handleCategorie = (cat) => {
    const val = cat === 'Toutes' ? '' : cat;
    setCategorie(val);
    setQuery({ search, categorie: val });
    setSearchParams(val ? { categorie: val } : {});
  };

  const current = HERO_SLIDES[slide];

  return (
    <main>
      {/* ── Carrousel héros ── */}
      <section
        className="text-center py-5"
        style={{ background: current.bg, transition: 'background 0.6s ease', minHeight: 260 }}
        aria-label="Bannière principale"
      >
        <div className="container py-4">
          <h1 className="display-5 fw-bold mb-2" style={{ color: current.accent, transition: 'color 0.4s' }}>
            {current.titre}
          </h1>
          <p className="lead text-white mb-4">{current.sous}</p>

          {/* Formulaire de recherche */}
          <form onSubmit={handleSearch} className="row g-2 justify-content-center" role="search">
            <div className="col-md-6">
              <label htmlFor="search-input" className="visually-hidden">Rechercher un livre</label>
              <input
                id="search-input"
                type="search"
                className="form-control form-control-lg"
                placeholder="Rechercher un titre, un auteur…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="col-auto">
              <button type="submit" className="btn btn-lg fw-bold" style={{ background: current.accent, border: 'none', color: '#111' }}>
                Chercher
              </button>
            </div>
          </form>

          {/* Indicateurs carrousel */}
          <div className="mt-3 d-flex justify-content-center gap-2" role="tablist" aria-label="Diapositives">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={slide === i}
                aria-label={`Diapositive ${i + 1}`}
                className="border-0 rounded-circle"
                style={{ width: 12, height: 12, background: slide === i ? current.accent : '#ffffff66', cursor: 'pointer', transition: 'background 0.3s' }}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Filtres catégories ── */}
      <section className="bg-light py-3 border-bottom" aria-label="Filtres par catégorie">
        <div className="container">
          <div className="d-flex gap-2 flex-wrap" role="group" aria-label="Catégories">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`btn btn-sm ${(cat === 'Toutes' && !categorie) || cat === categorie ? 'btn-warning fw-bold' : 'btn-outline-secondary'}`}
                onClick={() => handleCategorie(cat)}
                aria-pressed={(cat === 'Toutes' && !categorie) || cat === categorie}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Grille de livres ── */}
      <section className="container py-5" aria-label="Catalogue de livres">
        <h2 className="h4 fw-bold mb-4">
          {categorie ? `Catégorie : ${categorie}` : 'Tous nos livres'}
          {!loading && ` (${ouvrages.length})`}
        </h2>

        <AlertMessage type="danger" message={error} />

        {loading ? (
          <LoadingSpinner text="Chargement des livres…" />
        ) : ouvrages.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <p className="fs-1">📚</p>
            <p>Aucun livre trouvé pour cette recherche.</p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
            {ouvrages.map(ouvrage => (
              <div className="col" key={ouvrage.id}>
                <BookCard ouvrage={ouvrage} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
