# TP2_PWA — API Librairie en ligne

## Présentation du projet
API REST complète pour la gestion d'une librairie en ligne.
Inclut la gestion des ouvrages, catégories, utilisateurs, panier, commandes, listes de cadeaux, avis et commentaires.

## Membres de l'équipe
| Nom | Rôle |
|-----|------|
| Mamadou Ba | Backend API, base de données, authentification |
| Amary Samy | Backend API, tests Postman, documentation |

## Technologies utilisées
- Node.js + Express
- MySQL / MariaDB
- JWT (authentification)
- bcrypt (hash mot de passe)

## Installation et exécution

### 1. Cloner le dépôt
```bash
git clone https://github.com/Mamadou-19/-TP2_PWA.git
cd -TP2_PWA
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configurer le fichier .env
Crée un fichier `.env` à la racine :
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tonmotdepasse
DB_NAME=librairie
JWT_SECRET=tonsecret

### 4. Créer la base de données
Importe le script SQL fourni dans le dossier `/sql`

### 5. Démarrer le serveur
```bash
node server.js
```
Le serveur démarre sur `http://localhost:3000`

## Endpoints disponibles

### Auth
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | /api/auth/register | Inscription | Non |
| POST | /api/auth/login | Connexion | Non |

### Utilisateurs
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | /api/users/me | Profil connecté | Oui |
| GET | /api/users | Liste users | Admin |
| PUT | /api/users/:id | Modifier user | Oui |

### Catégories
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | /api/categories | Liste catégories | Non |
| POST | /api/categories | Créer catégorie | Admin |
| PUT | /api/categories/:id | Modifier catégorie | Admin |
| DELETE | /api/categories/:id | Supprimer catégorie | Admin |

### Ouvrages
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | /api/ouvrages | Liste ouvrages | Non |
| GET | /api/ouvrages/:id | Détail ouvrage | Non |
| POST | /api/ouvrages | Créer ouvrage | Admin |
| PUT | /api/ouvrages/:id | Modifier ouvrage | Admin |
| DELETE | /api/ouvrages/:id | Supprimer ouvrage | Admin |

### Panier
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| GET | /api/panier | Voir panier | Oui |
| POST | /api/panier/items | Ajouter item | Oui |
| PUT | /api/panier/items/:id | Modifier quantité | Oui |
| DELETE | /api/panier/items/:id | Supprimer item | Oui |

### Commandes
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | /api/commandes | Créer commande | Oui |
| GET | /api/commandes | Historique | Oui |
| GET | /api/commandes/:id | Détail commande | Oui |
| PUT | /api/commandes/:id/status | Modifier statut | Admin |

### Listes de cadeaux
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | /api/listes | Créer liste | Oui |
| GET | /api/listes/:code | Consulter liste | Non |
| POST | /api/listes/:id/items | Ajouter item | Oui |
| POST | /api/listes/:id/acheter | Acheter depuis liste | Oui |

### Avis & Commentaires
| Méthode | Route | Description | Auth |
|---------|-------|-------------|------|
| POST | /api/ouvrages/:id/avis | Laisser un avis | Oui |
| POST | /api/ouvrages/:id/commentaires | Soumettre commentaire | Oui |
| PUT | /api/commentaires/:id/valider | Valider commentaire | Éditeur |