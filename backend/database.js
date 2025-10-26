// models/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database', 'formular.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Eroare la conectarea la baza de date:', err.message);
  } else {
    console.log('Conectat la baza de date SQLite.');
  }
});

// Creăm tabelul dacă nu există
db.run(`
CREATE TABLE IF NOT EXISTS formular (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nume TEXT NOT NULL,
  cnp TEXT NOT NULL,
  suma REAL NOT NULL,
  tva REAL NOT NULL,
  total REAL NOT NULL,
  pdf_path TEXT,
  xml_path TEXT,
  data_trimiterii DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

module.exports = db;
