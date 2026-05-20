console.log("DB FILE CHARGÉ");

require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createConnection({
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'livresgourmands',
  port:     process.env.DB_PORT     || 3306
});

db.connect(err => {
  if (err) {
    console.error("ERREUR MYSQL ❌", err);
  } else {
    console.log('MySQL connecté ✅');
  }
});

module.exports = db;