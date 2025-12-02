// ./formController.js
const path = require('path');
const fs = require('fs');
const pdfGenerator = require('./pdfGenerator');
const xmlGenerator = require('./xmlGenerator');
const shortid = require('shortid');
const db = require('./database'); // Use the shared database instance
const uploadsDir = path.join(__dirname, '..', 'uploads');

exports.submitForm = async (req, res) => {
  try {
    const formData = req.body;

    // Convert total back to a number if it's formatted as a string
    const numericTotal = typeof formData.total === 'string' ? parseFloat(formData.total.replace(/,/g, '')) : formData.total;

    // Save payment record to our JSON database
    const newPayment = {
      id: shortid.generate(),
      tip_plata: formData.tipPlata, // Match the field name used in reports
      suma: numericTotal,
      data_platii: new Date().toISOString(),
      ...formData // Save all other form data
    };
    db.get('plati').push(newPayment).write();

    // Generate filenames based on person type
    const identifier = formData.tipPersoana === 'fizica' ? formData.cnp : formData.cui;
    const pdfPath = path.join(uploadsDir, 'pdf', `ordin_plata_${formData.tipPersoana}_${identifier}.pdf`);
    const xmlPath = path.join(uploadsDir, 'xml', `formular_${formData.tipPersoana}_${identifier}.xml`);

    console.log('Generating files at:', { pdfPath, xmlPath });

    // Generate both files
    await Promise.all([
      pdfGenerator.generatePDF({ ...formData, total: numericTotal }, pdfPath),
      xmlGenerator.generateXML({ ...formData, total: numericTotal }, xmlPath)
    ]);

    // Verify files were created
    if (!fs.existsSync(pdfPath) || !fs.existsSync(xmlPath)) {
      throw new Error('Failed to generate files');
    }
    
    // Update the record with file paths
    db.get('plati').find({ id: newPayment.id }).assign({ pdf_path: pdfPath, xml_path: xmlPath }).write();
    
    res.status(200).json({ 
      message: 'Formularul a fost trimis cu succes!',
      data: { tipPersoana: formData.tipPersoana, identifier }
    });

  } catch (err) {
    console.error('Form submission error:', err);
    res.status(500).json({ message: 'Eroare internă la procesarea formularului.' });
  }
};

exports.downloadPdf = async (req, res) => {
  try {
    const { cnp } = req.params;
    console.log('Download request for:', cnp);

    // Try both person types
    const possiblePaths = [
      path.join(uploadsDir, 'pdf', `ordin_plata_fizica_${cnp}.pdf`),
      path.join(uploadsDir, 'pdf', `ordin_plata_juridica_${cnp}.pdf`)
    ];

    const pdfPath = possiblePaths.find(p => fs.existsSync(p));
    console.log('Found PDF at:', pdfPath);

    if (!pdfPath) {
      console.log('PDF not found in paths:', possiblePaths);
      return res.status(404).json({ message: 'PDF nu a fost găsit' });
    }

    res.download(pdfPath);
  } catch (err) {
    console.error('PDF download error:', err);
    res.status(500).json({ message: 'Eroare la descărcarea PDF-ului' });
  }
};

exports.downloadXml = async (req, res) => {
  try {
    const { cnp } = req.params;
    console.log('Download request for:', cnp);

    // Try both person types
    const possiblePaths = [
      path.join(uploadsDir, 'xml', `formular_fizica_${cnp}.xml`),
      path.join(uploadsDir, 'xml', `formular_juridica_${cnp}.xml`)
    ];

    const xmlPath = possiblePaths.find(p => fs.existsSync(p));
    console.log('Found XML at:', xmlPath);

    if (!xmlPath) {
      console.log('XML not found in paths:', possiblePaths);
      return res.status(404).json({ message: 'XML nu a fost găsit' });
    }

    res.download(xmlPath);
  } catch (err) {
    console.error('XML download error:', err);
    res.status(500).json({ message: 'Eroare la descărcarea XML-ului' });
  }
};