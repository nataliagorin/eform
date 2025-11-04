// utils/xmlGenerator.js
const { create } = require('xmlbuilder2');
const fs = require('fs');

exports.generateXML = (data, filePath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = create({ version: '1.0', encoding: 'UTF-8' })
        .ele('formular')
          .ele('tipPersoana').txt(data.tipPersoana).up()
          .ele('detaliiPlata')
            .ele('tipPlata').txt(data.tipPlata).up()
            .ele('anFiscal').txt(data.anFiscal.toString()).up()
            .ele('suma').txt(data.suma.toFixed(2)).up()
            .ele('tva').txt(data.tva.toFixed(2)).up()
            .ele('total').txt(data.total.toFixed(2)).up()
          .up()
          .ele('contact')
            .ele('email').txt(data.email).up()
            .ele('telefon').txt(data.telefon).up()
            .ele('adresa').txt(data.adresa).up()
          .up();
      
      doc.ele('beneficiar')
        .ele('nume').txt(data.beneficiarNume).up()
        .ele('cui').txt(data.beneficiarCUI).up()
        .ele('iban').txt(data.beneficiarIBAN).up();

      // Add person-specific details
      if (data.tipPersoana === 'fizica') {
        doc.ele('persoanaFizica')
          .ele('iban').txt(data.platitorIBAN).up()
          .ele('nume').txt(data.nume).up()
          .ele('cnp').txt(data.cnp).up();
      } else {
        doc.ele('persoanaJuridica')
          .ele('denumire').txt(data.nume).up()
          .ele('cui').txt(data.cui).up()
          .ele('iban').txt(data.platitorIBAN).up()
          .ele('nrRegCom').txt(data.nrRegCom).up();
      }

      const xml = doc.end({ prettyPrint: true });
      fs.writeFile(filePath, xml, (err) => {
        if (err) return reject(err);
        resolve();
      });
    } catch (err) {
      reject(err);
    }
  });
};
