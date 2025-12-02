// routes/formRoutes.js
const express = require('express');
const router = express.Router();
const formController = require('./formController'); // Fix typo from 'fromController'
const reportController = require('./reportController');

// Add more detailed logging
router.use((req, res, next) => {
  console.log('Request received:', {
    method: req.method,
    path: req.path,
    params: req.params,
    body: req.body
  });
  next();
});

router.post('/', formController.submitForm);
router.get('/download/pdf/:cnp', formController.downloadPdf);  // lowercase 'pdf'
router.get('/download/xml/:cnp', formController.downloadXml);  // lowercase 'xml'
router.get('/report', reportController.generateReport);

module.exports = router;
