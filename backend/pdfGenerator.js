// utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const fs = require('fs');

function generatePaymentTable(doc, data, startY) {
  // Table header with adjusted spacing
  const tableTop = startY;
  const rowHeight = 25;
  const col1X = 50;
  const col2X = 350;
  const tableRight = 545;

  // Header background and text
  doc.rect(col1X, tableTop, tableRight - col1X, rowHeight).fillColor('#ffffff').stroke('#e2e8f0').fillAndStroke();

  doc.fillColor('#1e293b') // Dark text for header
     .fontSize(11)
     .font('Helvetica-Bold')
     .text('DESCRIERE', 65, startY + 8)
     .text('SUMA', col2X + 15, tableTop + 8);
  
  let rowY = tableTop + rowHeight;

  // Draw rows with tighter spacing
  function addRow(label, value, isTotal = false) {
    // Row background and horizontal line
    doc.rect(col1X, rowY, tableRight - col1X, rowHeight)
       .fillColor(isTotal ? '#f1f5f9' : '#ffffff') // Light gray for total row
       .fill()
       .strokeColor('#e2e8f0') // slate-200
       .stroke();

    if (isTotal) {
      doc.fillColor('#6d28d9'); // Use the darker violet for consistency
    } else {
      doc.fillColor('#1e293b'); // slate-800
    }

    doc
       .font(isTotal ? 'Helvetica-Bold' : 'Helvetica')
       .fontSize(10)
       .text(label, col1X + 15, rowY + 8)
       .font('Helvetica')
       .text(value, col2X - 15, rowY + 8, { align: 'right', width: 180 });

    rowY += rowHeight;
  }

  const formattedTotal = typeof data.total === 'number' ? data.total.toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : data.total;

  addRow('Suma:', `${data.suma.toLocaleString('ro-RO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} LEI`);
  addRow('TVA:', `${data.tva.toFixed(2)} %`);
  addRow('Total de plata:', `${formattedTotal} LEI`, true);

  // Draw vertical column lines
  doc.moveTo(col1X, tableTop)
     .lineTo(col1X, rowY)
     .moveTo(col2X, tableTop)
     .lineTo(col2X, rowY)
     .moveTo(tableRight, tableTop)
     .lineTo(tableRight, rowY)
     .strokeColor('#e2e8f0')
     .stroke();

  // Draw bottom border for the entire table
  doc.moveTo(col1X, rowY)
     .lineTo(tableRight, rowY)
     .strokeColor('#e2e8f0')
     .stroke();
}

function drawHeader(doc) {
  const headerY = doc.y;

  // Title
  doc.fontSize(24)
     .fillColor('#1e293b') // slate-800
     .font('Helvetica-Bold')
     .text('ORDIN DE PLATA', 50, headerY);

  // Document info on the right
  const docInfoY = headerY + 5;
  doc.fontSize(10)
     .fillColor('#64748b') // slate-500
     .font('Helvetica')
     .text(`Nr. Document: ${Date.now()}`, 400, docInfoY, { align: 'right', width: 145 })
     .text(`Data: ${new Date().toLocaleDateString('ro-RO')}`, 400, doc.y, { align: 'right', width: 145 });
  
  doc.moveTo(50, doc.y + 5)
     .lineTo(545, doc.y + 5)
     .strokeColor('#e2e8f0') // slate-200
     .stroke();
}

function drawField(doc, label, value, y) {
  doc.font('Helvetica-Bold')
     .text(label, 65, y)
     .font('Helvetica')
     .text(value, 200, y);
}

function drawSectionHeader(doc, title, y, contentHeight) {
  // Section Header
  doc.rect(50, y, 495, 30)
     .fillColor('#6d28d9') // A less bright violet
     .fill();
  
  doc.fillColor('#ffffff') // White text
     .fontSize(14)
     .font('Helvetica-Bold')
     .text(title, 60, y + 8);
  
  const contentTop = y + 30;

  // White box with border
  doc.rect(50, contentTop, 495, contentHeight)
     .fillColor('#ffffff')
     .fill()
     .strokeColor('#e2e8f0') // slate-200
     .stroke();

  return contentTop; // Return the position for the content inside the box
}

function drawPayerInfo(doc, data) {
  const sectionTop = doc.y + 25;
  const contentHeight = data.tipPersoana === 'fizica' ? 105 : 125;
  const contentTop = drawSectionHeader(doc, 'INFORMATII PLATITOR', sectionTop, contentHeight);

  // Content with adjusted spacing
  doc.fontSize(11)
     .fillColor('#1e293b') // slate-800
     .font('Helvetica');

  const startY = contentTop + 10;
  const lineHeight = 20;
  let currentY = startY;

  if (data.tipPersoana === 'fizica') {
    drawField(doc, 'Nume si Prenume:', data.nume, currentY); currentY += lineHeight;
    drawField(doc, 'CNP:', data.cnp, currentY); currentY += lineHeight;
    drawField(doc, 'Cont IBAN:', data.platitorIBAN, currentY); currentY += lineHeight;
    drawField(doc, 'Email:', data.email, currentY); currentY += lineHeight;
    drawField(doc, 'Telefon:', data.telefon, currentY);
  } else {
    drawField(doc, 'Denumire Firma:', data.nume, currentY); currentY += lineHeight;
    drawField(doc, 'CUI:', data.cui, currentY); currentY += lineHeight;
    drawField(doc, 'Nr. Reg. Com.:', data.nrRegCom, currentY); currentY += lineHeight;
    drawField(doc, 'Cont IBAN:', data.platitorIBAN, currentY); currentY += lineHeight;
    drawField(doc, 'Email:', data.email, currentY); currentY += lineHeight;
    drawField(doc, 'Telefon:', data.telefon, currentY);
  }
  doc.y = contentTop + contentHeight;
}

function drawBeneficiaryInfo(doc, data) {
  const sectionTop = doc.y + 15;
  const contentTop = drawSectionHeader(doc, 'INFORMATII BENEFICIAR', sectionTop, 70);

  doc.fontSize(11)
     .fillColor('#1e293b') // slate-800
     .font('Helvetica');

  drawField(doc, 'Nume Beneficiar:', data.beneficiarNume, contentTop + 10);
  drawField(doc, 'CUI/CIF Beneficiar:', data.beneficiarCUI, contentTop + 30);
  drawField(doc, 'Cont IBAN:', data.beneficiarIBAN, contentTop + 50);
  doc.y = contentTop + 70;
}

function drawPaymentDetails(doc, data) {
  const tableHeight = 100; // 4 rows * 25px height
  const sectionContentHeight = 60 + tableHeight; // Height for fields + table + padding
  const sectionTop = doc.y + 15;
  const contentTop = drawSectionHeader(doc, 'DETALII PLATA', sectionTop, sectionContentHeight);

  // Content with tighter spacing
  drawField(doc, 'Tip Plata:', data.tipPlata.replace(/_/g, ' ').toUpperCase(), contentTop + 10);
  drawField(doc, 'An Fiscal:', data.anFiscal.toString(), contentTop + 25);

  // Add a separator line before the table
  doc.moveTo(65, contentTop + 50)
     .lineTo(530, contentTop + 50)
     .strokeColor('#e2e8f0') // slate-200
     .stroke();

  // Draw the payment table inside the section
  generatePaymentTable(doc, data, contentTop + 60);
  doc.y = contentTop + sectionContentHeight;
}

function drawFooter(doc) {
  doc.fontSize(9)
     .fillColor('#64748b') // slate-500
     .font('Helvetica')
     .text(
       'Document generat automat prin sistemul E-Form. Valid fara semnatura si stampila.',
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

      // Add a light gray background to the entire page
      doc.rect(0, 0, doc.page.width, doc.page.height)
         .fillColor('#f8fafc').fill(); // Fundal

      drawHeader(doc);
      drawPayerInfo(doc, data);
      drawBeneficiaryInfo(doc, data);
      drawPaymentDetails(doc, data);
      drawFooter(doc);

      doc.end();
      stream.on('finish', resolve);
      stream.on('error', reject);

    } catch (err) {
      reject(err);
    }
  });
};
