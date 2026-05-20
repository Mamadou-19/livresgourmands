CREATE DATABASE IF NOT EXISTS librairie;
USE librairie;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100),
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('client','editeur','gestionnaire','administrateur') DEFAULT 'client',
  actif BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS ouvrages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(255),
  auteur VARCHAR(255),
  isbn VARCHAR(100) UNIQUE,
  description TEXT,
  prix DECIMAL(10,2),
  stock INT,
  categorie_id INT,
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (categorie_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS panier (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  actif BOOLEAN DEFAULT true,
  updated_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (client_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS panier_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  panier_id INT NOT NULL,
  ouvrage_id INT NOT NULL,
  quantite INT NOT NULL,
  prix_unitaire DECIMAL(10,2),
  FOREIGN KEY (panier_id) REFERENCES panier(id),
  FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id)
);

CREATE TABLE IF NOT EXISTS commandes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  total DECIMAL(10,2),
  statut ENUM('en_cours','payee','annulee','expediee') DEFAULT 'en_cours',
  adresse_livraison TEXT,
  mode_livraison VARCHAR(100),
  mode_paiement VARCHAR(100),
  created_at DATETIME DEFAULT NOW(),
  updated_at DATETIME DEFAULT NOW(),
  FOREIGN KEY (client_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS commande_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  commande_id INT NOT NULL,
  ouvrage_id INT NOT NULL,
  quantite INT NOT NULL,
  prix_unitaire DECIMAL(10,2),
  FOREIGN KEY (commande_id) REFERENCES commandes(id),
  FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id)
);

CREATE TABLE IF NOT EXISTS listes_cadeaux (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(255),
  proprietaire_id INT NOT NULL,
  code_partage VARCHAR(100) UNIQUE,
  date_creation DATETIME DEFAULT NOW(),
  FOREIGN KEY (proprietaire_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS liste_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  liste_id INT NOT NULL,
  ouvrage_id INT NOT NULL,
  quantite_souhaitee INT DEFAULT 1,
  FOREIGN KEY (liste_id) REFERENCES listes_cadeaux(id),
  FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id)
);

CREATE TABLE IF NOT EXISTS avis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  ouvrage_id INT NOT NULL,
  note INT CHECK (note BETWEEN 1 AND 5),
  commentaire TEXT,
  date DATETIME DEFAULT NOW(),
  UNIQUE KEY unique_avis (client_id, ouvrage_id),
  FOREIGN KEY (client_id) REFERENCES users(id),
  FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id)
);

CREATE TABLE IF NOT EXISTS commentaires (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  ouvrage_id INT NOT NULL,
  contenu TEXT,
  valide BOOLEAN DEFAULT false,
  date_soumission DATETIME DEFAULT NOW(),
  date_validation DATETIME,
  valide_par INT,
  FOREIGN KEY (client_id) REFERENCES users(id),
  FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id),
  FOREIGN KEY (valide_par) REFERENCES users(id)
);