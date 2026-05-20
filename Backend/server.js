require('dotenv').config();
const express = require('express');
const db = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const util = require('util');
const app = express();
const cors = require('cors');


app.use(cors());
app.use(express.json());
app.use(express.json());

const dbQuery = util.promisify(db.query).bind(db);

/* ================= MIDDLEWARE AUTH ================= */

function auth(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.sendStatus(403);
  try {
    const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token invalide' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    next();
  };
}

/* ================= AUTH ================= */

// Inscription
app.post('/api/auth/register', async (req, res) => {
  const { nom, email, password } = req.body;
  if (!nom || !email || !password)
    return res.status(400).json({ error: 'Champs requis' });

  try {
    const hash = await bcrypt.hash(password, 10);
    await dbQuery(
      'INSERT INTO users (nom, email, password_hash) VALUES (?, ?, ?)',
      [nom, email, hash]
    );
    res.json({ message: 'User created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Email déjà utilisé' });
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Connexion
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Champs requis' });

  try {
    const result = await dbQuery('SELECT * FROM users WHERE email = ?', [email]);
    if (result.length === 0)
      return res.status(404).json({ error: 'Utilisateur non trouvé' });

    const user = result[0];
    if (!user.actif)
      return res.status(403).json({ error: 'Compte désactivé' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid)
      return res.status(401).json({ error: 'Mot de passe incorrect' });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET
    );
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= UTILISATEURS ================= */

// Profil connecté
app.get('/api/users/me', auth, async (req, res) => {
  try {
    const result = await dbQuery(
      'SELECT id, nom, email, role, actif FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Liste tous les users (admin)
app.get('/api/users', auth, requireRole('administrateur'), async (req, res) => {
  try {
    const result = await dbQuery(
      'SELECT id, nom, email, role, actif FROM users'
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Modifier un user (admin ou owner)
app.put('/api/users/:id', auth, async (req, res) => {
  const targetId = parseInt(req.params.id);
  if (req.user.id !== targetId && req.user.role !== 'administrateur')
    return res.status(403).json({ error: 'Accès refusé' });

  const { nom, email, actif, role } = req.body;
  try {
    await dbQuery(
      'UPDATE users SET nom = ?, email = ?, actif = ?, role = ? WHERE id = ?',
      [nom, email, actif, role, targetId]
    );
    res.json({ message: 'Utilisateur mis à jour' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= CATÉGORIES ================= */

app.get('/api/categories', async (req, res) => {
  try {
    const result = await dbQuery('SELECT * FROM categories');
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/categories', auth, requireRole('editeur', 'gestionnaire', 'administrateur'), async (req, res) => {
  const { nom, description } = req.body;
  if (!nom) return res.status(400).json({ error: 'Nom requis' });
  try {
    await dbQuery('INSERT INTO categories (nom, description) VALUES (?, ?)', [nom, description]);
    res.json({ message: 'Catégorie créée' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Catégorie déjà existante' });
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/categories/:id', auth, requireRole('editeur', 'gestionnaire', 'administrateur'), async (req, res) => {
  const { nom, description } = req.body;
  try {
    await dbQuery('UPDATE categories SET nom = ?, description = ? WHERE id = ?',
      [nom, description, req.params.id]);
    res.json({ message: 'Catégorie mise à jour' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.delete('/api/categories/:id', auth, requireRole('editeur', 'gestionnaire', 'administrateur'), async (req, res) => {
  try {
    await dbQuery('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Catégorie supprimée' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= OUVRAGES ================= */

// Liste publique avec filtres (stock > 0 seulement)
app.get('/api/ouvrages', async (req, res) => {
  const { search, categorie_id, sort } = req.query;
  let sql = `
    SELECT o.*, c.nom AS categorie_nom
    FROM ouvrages o
    LEFT JOIN categories c ON o.categorie_id = c.id
    WHERE o.stock > 0
  `;
  const params = [];

  if (search) {
    sql += ' AND (o.titre LIKE ? OR o.auteur LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (categorie_id) {
    sql += ' AND o.categorie_id = ?';
    params.push(categorie_id);
  }
  if (sort === 'prix_asc') sql += ' ORDER BY o.prix ASC';
  else if (sort === 'prix_desc') sql += ' ORDER BY o.prix DESC';
  else if (sort === 'titre') sql += ' ORDER BY o.titre ASC';
  else sql += ' ORDER BY o.created_at DESC';

  try {
    const result = await dbQuery(sql, params);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Détail ouvrage (avec avis validés)
app.get('/api/ouvrages/:id', async (req, res) => {
  try {
    const ouvrage = await dbQuery('SELECT * FROM ouvrages WHERE id = ?', [req.params.id]);
    if (ouvrage.length === 0)
      return res.status(404).json({ error: 'Ouvrage non trouvé' });

    const avis = await dbQuery(
      'SELECT a.note, a.commentaire, a.date, u.nom FROM avis a JOIN users u ON a.client_id = u.id WHERE a.ouvrage_id = ?',
      [req.params.id]
    );
    res.json({ ...ouvrage[0], avis });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer ouvrage
app.post('/api/ouvrages', auth, requireRole('gestionnaire', 'administrateur'), async (req, res) => {
  const { titre, auteur, isbn, description, prix, stock, categorie_id } = req.body;
  if (!titre || !prix) return res.status(400).json({ error: 'Titre et prix requis' });
  try {
    await dbQuery(
      'INSERT INTO ouvrages (titre, auteur, isbn, description, prix, stock, categorie_id) VALUES (?,?,?,?,?,?,?)',
      [titre, auteur, isbn, description, prix, stock || 0, categorie_id]
    );
    res.json({ message: 'Ouvrage créé' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'ISBN déjà existant' });
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Modifier ouvrage
app.put('/api/ouvrages/:id', auth, requireRole('gestionnaire', 'administrateur'), async (req, res) => {
  const { titre, auteur, isbn, description, prix, stock, categorie_id } = req.body;
  try {
    await dbQuery(
      'UPDATE ouvrages SET titre=?, auteur=?, isbn=?, description=?, prix=?, stock=?, categorie_id=? WHERE id=?',
      [titre, auteur, isbn, description, prix, stock, categorie_id, req.params.id]
    );
    res.json({ message: 'Ouvrage mis à jour' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer ouvrage
app.delete('/api/ouvrages/:id', auth, requireRole('gestionnaire', 'administrateur'), async (req, res) => {
  try {
    await dbQuery('DELETE FROM ouvrages WHERE id = ?', [req.params.id]);
    res.json({ message: 'Ouvrage supprimé' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= PANIER ================= */

// Récupérer panier actif
app.get('/api/panier', auth, async (req, res) => {
  try {
    let panier = await dbQuery(
      'SELECT * FROM panier WHERE client_id = ? AND actif = true',
      [req.user.id]
    );
    if (panier.length === 0) {
      const result = await dbQuery(
        'INSERT INTO panier (client_id, actif) VALUES (?, true)',
        [req.user.id]
      );
      panier = [{ id: result.insertId, client_id: req.user.id, actif: true }];
    }
    const items = await dbQuery(
      `SELECT pi.*, o.titre, o.auteur, o.prix 
       FROM panier_items pi 
       JOIN ouvrages o ON pi.ouvrage_id = o.id 
       WHERE pi.panier_id = ?`,
      [panier[0].id]
    );
    res.json({ panier: panier[0], items });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter item au panier
app.post('/api/panier/items', auth, async (req, res) => {
  const { ouvrage_id, quantite } = req.body;
  if (!ouvrage_id || !quantite)
    return res.status(400).json({ error: 'ouvrage_id et quantite requis' });

  try {
    // Récupérer ou créer panier actif
    let panier = await dbQuery(
      'SELECT * FROM panier WHERE client_id = ? AND actif = true',
      [req.user.id]
    );
    if (panier.length === 0) {
      const result = await dbQuery(
        'INSERT INTO panier (client_id, actif) VALUES (?, true)',
        [req.user.id]
      );
      panier = [{ id: result.insertId }];
    }

    // Vérifier stock
    const ouvrage = await dbQuery('SELECT * FROM ouvrages WHERE id = ?', [ouvrage_id]);
    if (ouvrage.length === 0)
      return res.status(404).json({ error: 'Ouvrage non trouvé' });
    if (ouvrage[0].stock < quantite)
      return res.status(400).json({ error: 'Stock insuffisant' });

    // Vérifier si déjà dans le panier
    const existing = await dbQuery(
      'SELECT * FROM panier_items WHERE panier_id = ? AND ouvrage_id = ?',
      [panier[0].id, ouvrage_id]
    );
    if (existing.length > 0) {
      await dbQuery(
        'UPDATE panier_items SET quantite = quantite + ? WHERE panier_id = ? AND ouvrage_id = ?',
        [quantite, panier[0].id, ouvrage_id]
      );
    } else {
      await dbQuery(
        'INSERT INTO panier_items (panier_id, ouvrage_id, quantite, prix_unitaire) VALUES (?,?,?,?)',
        [panier[0].id, ouvrage_id, quantite, ouvrage[0].prix]
      );
    }
    res.json({ message: 'Item ajouté au panier' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Modifier quantité d'un item
app.put('/api/panier/items/:id', auth, async (req, res) => {
  const { quantite } = req.body;
  if (!quantite || quantite < 1)
    return res.status(400).json({ error: 'Quantité invalide' });
  try {
    await dbQuery('UPDATE panier_items SET quantite = ? WHERE id = ?',
      [quantite, req.params.id]);
    res.json({ message: 'Quantité mise à jour' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer item du panier
app.delete('/api/panier/items/:id', auth, async (req, res) => {
  try {
    await dbQuery('DELETE FROM panier_items WHERE id = ?', [req.params.id]);
    res.json({ message: 'Item retiré du panier' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= COMMANDES ================= */

// Créer commande
app.post('/api/commandes', auth, async (req, res) => {
  const { items, adresse_livraison, mode_livraison, mode_paiement } = req.body;
  if (!items || items.length === 0)
    return res.status(400).json({ error: 'Items requis' });

  try {
    // Vérifier stock
    for (let item of items) {
      const result = await dbQuery('SELECT * FROM ouvrages WHERE id = ?', [item.ouvrage_id]);
      if (!result[0] || result[0].stock < item.quantite)
        return res.status(400).json({ error: `Stock insuffisant pour l'ouvrage ${item.ouvrage_id}` });
    }

    // Calculer total
    let total = 0;
    for (let item of items) {
      const result = await dbQuery('SELECT prix FROM ouvrages WHERE id = ?', [item.ouvrage_id]);
      total += item.quantite * result[0].prix;
    }

    // Insérer commande
    const commande = await dbQuery(
      'INSERT INTO commandes (client_id, total, statut, adresse_livraison, mode_livraison, mode_paiement) VALUES (?,?,?,?,?,?)',
      [req.user.id, total, 'en_cours', adresse_livraison, mode_livraison, mode_paiement]
    );
    const commande_id = commande.insertId;

    // Insérer items + décrémenter stock
    for (let item of items) {
      const ouvrage = await dbQuery('SELECT prix FROM ouvrages WHERE id = ?', [item.ouvrage_id]);
      await dbQuery(
        'INSERT INTO commande_items (commande_id, ouvrage_id, quantite, prix_unitaire) VALUES (?,?,?,?)',
        [commande_id, item.ouvrage_id, item.quantite, ouvrage[0].prix]
      );
      await dbQuery('UPDATE ouvrages SET stock = stock - ? WHERE id = ?',
        [item.quantite, item.ouvrage_id]);
    }

    res.json({ message: 'Commande créée', commande_id, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Historique commandes
app.get('/api/commandes', auth, async (req, res) => {
  try {
    const result = await dbQuery(
      'SELECT * FROM commandes WHERE client_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Détail commande
app.get('/api/commandes/:id', auth, async (req, res) => {
  try {
    const commande = await dbQuery('SELECT * FROM commandes WHERE id = ?', [req.params.id]);
    if (commande.length === 0)
      return res.status(404).json({ error: 'Commande non trouvée' });

    if (commande[0].client_id !== req.user.id && req.user.role !== 'administrateur')
      return res.status(403).json({ error: 'Accès refusé' });

    const items = await dbQuery(
      `SELECT ci.*, o.titre, o.auteur 
       FROM commande_items ci 
       JOIN ouvrages o ON ci.ouvrage_id = o.id 
       WHERE ci.commande_id = ?`,
      [req.params.id]
    );
    res.json({ ...commande[0], items });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour statut commande
app.put('/api/commandes/:id/status', auth, requireRole('administrateur', 'gestionnaire'), async (req, res) => {
  const { statut } = req.body;
  const validStatuts = ['en_cours', 'payee', 'annulee', 'expediee'];
  if (!validStatuts.includes(statut))
    return res.status(400).json({ error: 'Statut invalide' });
  try {
    await dbQuery('UPDATE commandes SET statut = ? WHERE id = ?', [statut, req.params.id]);
    res.json({ message: 'Statut mis à jour' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= LISTES DE CADEAUX ================= */

// Créer liste
app.post('/api/listes', auth, async (req, res) => {
  const { nom } = req.body;
  if (!nom) return res.status(400).json({ error: 'Nom requis' });
  const code_partage = Math.random().toString(36).substring(2, 10).toUpperCase();
  try {
    await dbQuery(
      'INSERT INTO listes_cadeaux (nom, proprietaire_id, code_partage) VALUES (?,?,?)',
      [nom, req.user.id, code_partage]
    );
    res.json({ message: 'Liste créée', code_partage });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Consulter liste par code
app.get('/api/listes/:code', async (req, res) => {
  try {
    const liste = await dbQuery(
      'SELECT * FROM listes_cadeaux WHERE code_partage = ?',
      [req.params.code]
    );
    if (liste.length === 0)
      return res.status(404).json({ error: 'Liste non trouvée' });

    const items = await dbQuery(
      `SELECT li.*, o.titre, o.auteur, o.prix 
       FROM liste_items li 
       JOIN ouvrages o ON li.ouvrage_id = o.id 
       WHERE li.liste_id = ?`,
      [liste[0].id]
    );
    res.json({ ...liste[0], items });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter item à une liste
app.post('/api/listes/:id/items', auth, async (req, res) => {
  const { ouvrage_id, quantite_souhaitee } = req.body;
  try {
    await dbQuery(
      'INSERT INTO liste_items (liste_id, ouvrage_id, quantite_souhaitee) VALUES (?,?,?)',
      [req.params.id, ouvrage_id, quantite_souhaitee || 1]
    );
    res.json({ message: 'Item ajouté à la liste' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Acheter depuis une liste
app.post('/api/listes/:id/acheter', auth, async (req, res) => {
  const { ouvrage_id, quantite } = req.body;
  try {
    const ouvrage = await dbQuery('SELECT * FROM ouvrages WHERE id = ?', [ouvrage_id]);
    if (!ouvrage[0] || ouvrage[0].stock < quantite)
      return res.status(400).json({ error: 'Stock insuffisant' });

    const commande = await dbQuery(
      'INSERT INTO commandes (client_id, total, statut) VALUES (?,?,?)',
      [req.user.id, ouvrage[0].prix * quantite, 'en_cours']
    );
    await dbQuery(
      'INSERT INTO commande_items (commande_id, ouvrage_id, quantite, prix_unitaire) VALUES (?,?,?,?)',
      [commande.insertId, ouvrage_id, quantite, ouvrage[0].prix]
    );
    await dbQuery('UPDATE ouvrages SET stock = stock - ? WHERE id = ?', [quantite, ouvrage_id]);

    res.json({ message: 'Achat effectué depuis la liste', commande_id: commande.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= AVIS ================= */

app.post('/api/ouvrages/:id/avis', auth, async (req, res) => {
  const { note, commentaire } = req.body;
  if (!note || note < 1 || note > 5)
    return res.status(400).json({ error: 'Note entre 1 et 5 requise' });

  try {
    // Vérifier que le client a acheté cet ouvrage
    const achat = await dbQuery(
      `SELECT ci.id FROM commande_items ci
       JOIN commandes c ON ci.commande_id = c.id
       WHERE c.client_id = ? AND ci.ouvrage_id = ? AND c.statut = 'payee'`,
      [req.user.id, req.params.id]
    );
    if (achat.length === 0)
      return res.status(403).json({ error: 'Vous devez avoir acheté cet ouvrage pour laisser un avis' });

    await dbQuery(
      'INSERT INTO avis (client_id, ouvrage_id, note, commentaire) VALUES (?,?,?,?)',
      [req.user.id, req.params.id, note, commentaire]
    );
    res.json({ message: 'Avis ajouté' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Vous avez déjà laissé un avis pour cet ouvrage' });
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= COMMENTAIRES ================= */

// Soumettre commentaire
app.post('/api/ouvrages/:id/commentaires', auth, async (req, res) => {
  const { contenu } = req.body;
  if (!contenu) return res.status(400).json({ error: 'Contenu requis' });
  try {
    await dbQuery(
      'INSERT INTO commentaires (client_id, ouvrage_id, contenu, valide) VALUES (?,?,?,false)',
      [req.user.id, req.params.id, contenu]
    );
    res.json({ message: 'Commentaire soumis, en attente de validation' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Valider ou rejeter commentaire (éditeur)
app.put('/api/commentaires/:id/valider', auth, requireRole('editeur', 'administrateur'), async (req, res) => {
  const { valide } = req.body;
  try {
    await dbQuery(
      'UPDATE commentaires SET valide = ?, date_validation = NOW(), valide_par = ? WHERE id = ?',
      [valide, req.user.id, req.params.id]
    );
    res.json({ message: valide ? 'Commentaire validé' : 'Commentaire rejeté' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

/* ================= DÉMARRAGE ================= */
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});