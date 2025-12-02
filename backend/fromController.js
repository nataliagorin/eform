// controllers/formController.js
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
    const data = req.body;
    const { cnp, cui } = data;
    const identifier = cnp || cui; // Folosim CNP sau CUI pentru un identificator unic

    if (!identifier) {
      return res.status(400).json({ message: 'CNP sau CUI este obligatoriu.' });
    }

    // 🔹 Generăm PDF
    const pdfPath = path.join(uploadsDir, 'pdf', `ordin_plata_${identifier}.pdf`);
    await pdfGenerator.generatePDF(data, pdfPath);

    // 🔹 Generăm XML
    const xmlPath = path.join(uploadsDir, 'xml', `formular_${identifier}.xml`);
    // Presupunem ca xmlGenerator.generateXML accepta tot obiectul 'data'
    await xmlGenerator.generateXML(data, xmlPath);

    // 🔹 Salvăm în baza de date
    const query = `
      INSERT INTO formular (
        tip_persoana, nume, cnp, cui, nr_reg_com, platitor_iban, email, telefon,
        beneficiar_nume, beneficiar_cui, beneficiar_iban,
        tip_plata, an_fiscal, suma, tva, total, pdf_path, xml_path
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      data.tipPersoana, data.nume, data.cnp, data.cui, data.nrRegCom, data.platitorIBAN, data.email, data.telefon,
      data.beneficiarNume, data.beneficiarCUI, data.beneficiarIBAN,
      data.tipPlata, data.anFiscal, data.suma, data.tva, data.total,
      pdfPath, xmlPath
    ];

    db.run(query, params, function (err) {
      if (err) {
        console.error(err);
        // Verificam daca eroarea este de cheie unica (CNP/CUI duplicat)
        if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ 
                message: `O înregistrare cu acest CNP/CUI (${identifier}) există deja.`,
                error: 'Conflict'
            });
        }
        return res.status(500).json({ message: 'Eroare la salvarea în baza de date.' });
      }

      res.status(200).json({ message: 'Formularul a fost trimis cu succes!' });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Eroare internă la procesarea formularului.', error: err.message });
  }
};
