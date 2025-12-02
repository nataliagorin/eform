// backend/database.js
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

// Initialize the database with a default structure if it's empty
db.defaults({ plati: [] }).write();

module.exports = db;