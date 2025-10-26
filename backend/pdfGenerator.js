// utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const fs = require('fs');

exports.generatePDF = (data, filePath) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);
    doc.fontSize(18).text('Ordin de Plată', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12);
    doc.text(`Nume: ${data.nume}`);
    doc.text(`CNP: ${data.cnp}`);
    doc.text(`Sumă: ${data.suma.toFixed(2)} lei`);
    doc.text(`TVA: ${data.tva.toFixed(2)} %`);
    doc.text(`Total de plată: ${data.total.toFixed(2)} lei`);
    doc.moveDown();
    doc.text('Mulțumim pentru plata efectuată!', { align: 'center' });

    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
};
