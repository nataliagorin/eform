// ./formController.js
const path = require('path');
const fs = require('fs');
const pdfGenerator = require('./pdfGenerator');
const xmlGenerator = require('./xmlGenerator');
const db = require('./database');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(path.join(uploadsDir, 'pdf'), { recursive: true });
  fs.mkdirSync(path.join(uploadsDir, 'xml'), { recursive: true });
}

exports.submitForm = async (req, res) => {
  try {
    const {
      tipPersoana, nume, cnp, cui, nrRegCom, platitorIBAN,
      email, telefon, adresa, tipPlata, anFiscal, suma, tva, total,
      // Beneficiary fields
      beneficiarNume, beneficiarCUI, beneficiarIBAN
    } = req.body;

    // Convert total back to a number if it's formatted as a string
    const numericTotal = typeof total === 'string' ? parseFloat(total.replace(/,/g, '')) : total;

    // Create uploads directories if they don't exist
    const pdfDir = path.join(uploadsDir, 'pdf');
    const xmlDir = path.join(uploadsDir, 'xml');
    if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir, { recursive: true });
    if (!fs.existsSync(xmlDir)) fs.mkdirSync(xmlDir, { recursive: true });

    // Generate filenames based on person type
    const identifier = tipPersoana === 'fizica' ? cnp : cui;
    const pdfPath = path.join(pdfDir, `ordin_plata_${tipPersoana}_${identifier}.pdf`);
    const xmlPath = path.join(xmlDir, `formular_${tipPersoana}_${identifier}.xml`);

    console.log('Generating files at:', { pdfPath, xmlPath });

    // Generate both files
    await Promise.all([
      pdfGenerator.generatePDF({ ...req.body, total: numericTotal }, pdfPath),
      xmlGenerator.generateXML({ ...req.body, total: numericTotal }, xmlPath)
    ]);

    // Verify files were created
    if (!fs.existsSync(pdfPath) || !fs.existsSync(xmlPath)) {
      throw new Error('Failed to generate files');
    }

    // Save to database
    const query = `
      INSERT INTO formular (
        tip_persoana, nume, cnp, cui, nr_reg_com, platitor_iban, email, telefon, adresa,
        tip_plata, an_fiscal, suma, tva, total,
        beneficiar_nume, beneficiar_cui, beneficiar_iban,
        pdf_path, xml_path
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      tipPersoana, nume, cnp || null, cui || null, nrRegCom || null, platitorIBAN,
      email, telefon, adresa, tipPlata,
      anFiscal, suma, tva, numericTotal,
      beneficiarNume, beneficiarCUI, beneficiarIBAN,
      pdfPath, xmlPath
    ];

    db.run(query, params, function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Eroare la salvarea în baza de date.' });
      }

      res.status(200).json({ 
        message: 'Formularul a fost trimis cu succes!',
        data: { tipPersoana, identifier }
      });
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