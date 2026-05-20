# 📚 LivresGourmands

Site e-commerce de livres de cuisine développé avec React, Node.js, Express et MySQL.

**Cours** : 420-WA6-AG — Programmation Web avancée  
**Session** : H2026

---

## 🚀 Lancer le projet

### Prérequis
- Node.js v18+
- MySQL (XAMPP ou autre)
- npm

### Backend

```bash
cd backend
npm install
```

Créez un fichier `.env` :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=livresgourmands
DB_PORT=3306
JWT_SECRET=un_secret_long_et_aleatoire
```

Importez la base de données dans phpMyAdmin, puis :

```bash
node server.js
```

Le serveur démarre sur **http://localhost:5000**

### Frontend

```bash
cd frontend
npm install
npm start
```

L'application démarre sur **http://localhost:3000**

---

## 🗂️ Structure du projet

```
frontend/
├── src/
│   ├── components/
│   │   ├── layout/       # Navbar, Footer, CartDrawer
│   │   └── ui/           # AlertMessage, BookCard, LoadingSpinner, ProtectedRoute
│   ├── context/
│   │   ├── AuthContext.js   # Authentification JWT
│   │   └── CartContext.js   # Panier (useReducer + localStorage)
│   ├── hooks/
│   │   └── useOuvrages.js
│   ├── pages/
│   │   ├── HomePage.js
│   │   ├── ProductPage.js
│   │   ├── CartPage.js
│   │   ├── LoginPage.js
│   │   └── AdminDashboard.js
│   └── services/
│       └── api.js           # Axios + interceptors
backend/
├── server.js    # API REST Express
├── db.js        # Connexion MySQL
└── .env         # Variables d'environnement
```

---

## ✨ Fonctionnalités

- **Page d'accueil** — carrousel, filtres par catégorie, recherche, cartes livres
- **Page produit** — détails, stock, avis, ajout au panier avec quantité
- **Panier dynamique** — drawer animé, Context API, persistance localStorage
- **Authentification** — JWT, rôles (client / administrateur)
- **Dashboard admin** — CRUD ouvrages, consultation commandes, route protégée

---

## 🛠️ Technologies

| Frontend | Backend |
|---|---|
| React 18 | Node.js / Express |
| React Router v6 | MySQL2 |
| Bootstrap 5 | JWT |
| Axios | bcrypt |
| Context API | dotenv |

---

## 👤 Compte administrateur (test)

| Champ | Valeur |
|---|---|
| Email | admin@livresgourmands.ca |
| Mot de passe | password |
