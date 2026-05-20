# 📚 LivresGourmands — Étape 3

**Cours :** 420-WA6-AG · Programmation Web avancée  
**Session :** H2026  
**Date de remise :** 19 mai 2026 à 23 h 59

---

## Table des matières

1. [Aperçu du projet](#aperçu)
2. [Structure du dépôt](#structure)
3. [Installation et démarrage](#installation)
4. [Pages et fonctionnalités](#pages)
5. [Architecture technique](#architecture)
6. [Livrables](#livrables)

---

## Aperçu

LivresGourmands est une boutique en ligne de livres de cuisine.  
Ce dépôt contient le **front-end React** connecté à une API REST Node.js/Express/MySQL.

---

## Structure du dépôt

```
livresgourmands/
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.js        ← Barre de navigation responsive
│   │   │   │   ├── Footer.js        ← Pied de page
│   │   │   │   └── CartDrawer.js    ← Panier coulissant
│   │   │   └── ui/
│   │   │       ├── BookCard.js      ← Carte livre réutilisable
│   │   │       ├── AlertMessage.js  ← Messages d'erreur/succès
│   │   │       ├── LoadingSpinner.js← Indicateur de chargement
│   │   │       └── ProtectedRoute.js← Garde de route admin
│   │   ├── context/
│   │   │   ├── CartContext.js       ← État global du panier + localStorage
│   │   │   └── AuthContext.js       ← État global de l'authentification
│   │   ├── hooks/
│   │   │   └── useOuvrages.js       ← Hook personnalisé API ouvrages
│   │   ├── pages/
│   │   │   ├── HomePage.js          ← Accueil + carrousel + filtres
│   │   │   ├── ProductPage.js       ← Fiche produit dynamique
│   │   │   ├── CartPage.js          ← Page panier complète
│   │   │   ├── LoginPage.js         ← Connexion
│   │   │   └── AdminDashboard.js    ← Dashboard admin (CRUD + commandes)
│   │   ├── services/
│   │   │   └── api.js               ← Axios + tous les appels API
│   │   ├── App.js                   ← Routeur principal
│   │   └── index.js                 ← Point d'entrée React
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## Installation et démarrage

### Prérequis
- Node.js 18+
- API back-end lancée sur `http://localhost:3001`

### Étapes

```bash
# 1. Cloner le dépôt
git clone <url-du-repo>
cd livresgourmands/frontend

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Modifier REACT_APP_API_URL si nécessaire

# 4. Lancer en développement
npm start
# → http://localhost:3000

# 5. Compiler pour la production
npm run build
```

---

## Pages et fonctionnalités

| Page | URL | Description |
|------|-----|-------------|
| Accueil | `/` | Carrousel héros, barre de recherche, filtres par catégorie, grille de livres |
| Produit | `/produit/:id` | Image, infos, stock, sélecteur de quantité, avis |
| Panier | `/panier` | Gestion quantités, suppression, total, résumé |
| Connexion | `/login` | Formulaire d'authentification admin |
| Dashboard | `/admin` | CRUD ouvrages, consultation commandes (protégé) |

---

## Architecture technique

### Gestion d'état

| Fonctionnalité | Solution |
|----------------|----------|
| Panier (global) | `CartContext` + `useReducer` |
| Persistance panier | `localStorage` (clé `lg_cart`) |
| Authentification | `AuthContext` + `localStorage` (clé `lg_user`) |
| Données API | `useOuvrages` / `useOuvrage` hooks |

### Communication API

Tous les appels passent par `src/services/api.js` (instance Axios).  
Un intercepteur global transforme les erreurs en messages lisibles pour l'utilisateur.

```
Endpoints utilisés :
GET    /api/ouvrages          → liste des livres
GET    /api/ouvrages/:id      → détail d'un livre
POST   /api/ouvrages          → créer un livre (admin)
PUT    /api/ouvrages/:id      → modifier un livre (admin)
DELETE /api/ouvrages/:id      → supprimer un livre (admin)
GET    /api/commandes         → liste des commandes (admin)
POST   /api/auth/login        → connexion
POST   /api/auth/logout       → déconnexion
```

### Accessibilité (WCAG AA)

- Attributs `aria-label`, `aria-live`, `role` sur tous les éléments interactifs
- Hiérarchie des titres (`h1`→`h2`→`h3`) respectée sur chaque page
- Lien d'évitement "Aller au contenu principal"
- Contraste texte/fond conforme aux ratios WCAG AA
- Focus visible sur tous les éléments interactifs
- Responsive : mobile (320px+), tablette, desktop

---

## Livrables

- [x] Dossier `frontend/` avec code React organisé
- [x] Maquettes Figma : [lien à ajouter]
- [x] Prototype Adobe XD : [lien à ajouter]
- [x] Dossier de conception PDF : [lien à ajouter]
- [x] Vidéo de démonstration : [lien à ajouter]
- [x] README à jour
