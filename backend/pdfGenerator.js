// utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Helper function for drawing table rows
function drawTableRow(doc, y, label, value, isTotal = false) {
  const startX = 50;
  const width = 495;
  
  doc.rect(startX, y, width, 25)
     .fillColor(isTotal ? '#f1f5f9' : '#ffffff')
     .fill()
     .strokeColor('#e2e8f0')
     .stroke();

  doc.fillColor('#1f2937')
     .font(isTotal ? 'Helvetica-Bold' : 'Helvetica')
     .fontSize(11)
     .text(label, startX + 20, y + 8)
     .text(value, startX + 300, y + 8);

  return y + 25;
}

function generatePaymentTable(doc, data, startY) {
  // Table header with adjusted spacing
  doc.rect(50, startY, 495, 25)
     .fillColor('#1e40af')
     .fill();

  doc.fillColor('#ffffff')
     .fontSize(11)
     .font('Helvetica-Bold')
     .text('DESCRIERE', 70, startY + 8)
     .text('SUMA', 350, startY + 8);

  // Table rows with consistent spacing
  let rowTop = startY + 25;

  // Draw rows with tighter spacing
  function addRow(label, value, isTotal = false) {
    doc.rect(50, rowTop, 495, 25)
       .fillColor(isTotal ? '#f1f5f9' : '#ffffff')
       .fill()
       .strokeColor('#e2e8f0')
       .stroke();

    doc.fillColor('#1f2937')
       .font(isTotal ? 'Helvetica-Bold' : 'Helvetica')
       .fontSize(11)
       .text(label, 70, rowTop + 8)
       .text(value, 350, rowTop + 8);

    rowTop += 25;
  }

  addRow('Suma:', `${data.suma.toFixed(2)} LEI`);
  addRow('TVA:', `${data.tva.toFixed(2)}%`);
  addRow('Total:', `${data.total.toFixed(2)} LEI`, true);
}

function drawHeader(doc) {
  // Title
  doc.fontSize(24)
     .fillColor('#1a365d')
     .font('Helvetica-Bold')
     .text('ORDIN DE PLATA', { align: 'center' });
}

function drawDocumentInfo(doc, data) {
  const boxTop = 100;
  
  // Gray background box
  doc.rect(50, boxTop, 495, 40)
     .fillColor('#f8fafc')
     .fill();

  // Document info text
  doc.fillColor('#475569')
     .fontSize(10)
     .font('Helvetica')
     .text(`Nr. Document: ${Date.now()}`, 60, boxTop + 12)
     .text(`Data: ${new Date().toLocaleDateString('en-GB')}`, 350, boxTop + 12);
}

function drawField(doc, label, value, y) {
  doc.font('Helvetica')
     .text(label, 70, y)
     .font('Helvetica-Bold')
     .text(value, 200, y);
}

function drawPayerInfo(doc, data) {
  const sectionTop = 160; // Reduced from 180
  
  // Section title
  doc.fontSize(16)
     .fillColor('#1e40af')
     .font('Helvetica-Bold')
     .text('INFORMATII PLATITOR', 50, sectionTop);

  // White box with border - adjusted spacing
  doc.rect(50, sectionTop + 25, 495, 110)
     .fillColor('#ffffff')
     .fill()
     .strokeColor('#e2e8f0')
     .stroke();

  // Content with adjusted spacing
  doc.fontSize(11)
     .fillColor('#1f2937')
     .font('Helvetica');

  if (data.tipPersoana === 'fizica') {
    drawField(doc, 'Nume si Prenume:', data.nume, sectionTop + 35);
    drawField(doc, 'CNP:', data.cnp, sectionTop + 55);
    drawField(doc, 'Email:', data.email, sectionTop + 75);
    drawField(doc, 'Telefon:', data.telefon, sectionTop + 95);
  } else {
    drawField(doc, 'Denumire Firma:', data.nume, sectionTop + 35);
    drawField(doc, 'CUI:', data.cui, sectionTop + 55);
    drawField(doc, 'Nr. Reg. Com.:', data.nrRegCom, sectionTop + 75);
    drawField(doc, 'Email:', data.email, sectionTop + 95);
    drawField(doc, 'Telefon:', data.telefon, sectionTop + 115);
  }
}

function drawPaymentDetails(doc, data) {
  const sectionTop = 310;

  // Section title with adjusted spacing
  doc.fontSize(16)
     .fillColor('#1e40af')
     .font('Helvetica-Bold')
     .text('DETALII PLATA', 50, sectionTop);

  // Payment info box with tighter spacing
  doc.rect(50, sectionTop + 20, 495, 50)  // Reduced height from 60 to 50
     .fillColor('#ffffff')
     .fill()
     .strokeColor('#e2e8f0')
     .stroke();

  // Content with tighter spacing
  drawField(doc, 'Tip Plata:', data.tipPlata.replace(/_/g, ' ').toUpperCase(), sectionTop + 30);
  drawField(doc, 'An Fiscal:', data.anFiscal.toString(), sectionTop + 45);

  // Move table closer to the header
  generatePaymentTable(doc, data, sectionTop + 80); // Reduced from +100 to +80
}

function drawFooter(doc) {
  doc.fontSize(8)
     .fillColor('#94a3b8')
     .font('Helvetica')
     .text(
       'Document generat automat de sistemul E-Form. Valid fara semnatura.',
       50,
       doc.page.height - 50,
       { align: 'center' }
     );
}

exports.generatePDF = (data, filePath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        info: {
          Title: 'ORDIN DE PLATA',
          Author: 'E-Form System',
          Subject: 'Plata Taxa'
        }
      });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      drawHeader(doc);
      drawDocumentInfo(doc, data);
      drawPayerInfo(doc, data);
      drawPaymentDetails(doc, data);
      generatePaymentTable(doc, data, 410); // Adjusted position for the table
      drawFooter(doc);

      doc.end();
      stream.on('finish', resolve);
      stream.on('error', reject);

    } catch (err) {
      reject(err);
    }
  });
};
