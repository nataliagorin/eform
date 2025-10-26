// controllers/formController.js
const path = require('path');
const fs = require('fs');
const pdfGenerator = require('../utils/pdfGenerator');
const xmlGenerator = require('../utils/xmlGenerator');
const db = require('../models/database');

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(path.join(uploadsDir, 'pdf'), { recursive: true });
  fs.mkdirSync(path.join(uploadsDir, 'xml'), { recursive: true });
}

exports.submitForm = async (req, res) => {
  try {
    const { nume, cnp, suma, tva, total } = req.body;

    // 🔹 Generăm PDF
    const pdfPath = path.join(uploadsDir, 'pdf', `ordin_plata_${cnp}.pdf`);
    await pdfGenerator.generatePDF({ nume, cnp, suma, tva, total }, pdfPath);

    // 🔹 Generăm XML
    const xmlPath = path.join(uploadsDir, 'xml', `formular_${cnp}.xml`);
    await xmlGenerator.generateXML({ nume, cnp, suma, tva, total }, xmlPath);

    // 🔹 Salvăm în baza de date
    const query = `INSERT INTO formular (nume, cnp, suma, tva, total, pdf_path, xml_path)
                   VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const params = [nume, cnp, suma, tva, total, pdfPath, xmlPath];

    db.run(query, params, function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Eroare la salvarea în baza de date.' });
      }

      res.status(200).json({ message: 'Formularul a fost trimis cu succes!' });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Eroare internă la procesarea formularului.' });
  }
};
