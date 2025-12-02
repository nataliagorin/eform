// app.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const formRoutes = require('./formRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend directory
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Routes
app.use('/api/formular', formRoutes);

// Serve index.html for root path
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Serve the report page
app.get('/report-page', (req, res) => {
  // This sends the HTML file that contains the JavaScript to fetch and display the report data.
  res.sendFile(path.join(__dirname, 'report_template.html'));
});

// Test endpoint
app.get('/test', (req, res) => {
  res.send('Server Backend Formular Electronic funcționează!');
});

// Pornire server
app.listen(PORT, () => {
  console.log(`Serverul rulează pe portul ${PORT}`);
});
