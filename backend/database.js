// models/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure database directory exists
const dbDir = path.join(__dirname, '..', 'database');
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'formular.db');

/* Pentru a asigura persistența datelor, acest bloc este comentat.
// Delete existing database file if it exists
if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
}
*/

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Eroare la conectarea la baza de date:', err.message);
    } else {
        console.log('Conectat la baza de date SQLite.');
        
        // Read and execute schema.sql
        const schema = fs.readFileSync(path.join(dbDir, 'schema.sql'), 'utf8');
        db.exec(schema, (err) => {
            if (err) {
                console.error('Eroare la crearea tabelelor:', err.message);
            } else {
                console.log('Schema bazei de date a fost creată cu succes.');
            }
        });
    }
});

module.exports = db;
