// utils/xmlGenerator.js
const { create } = require('xmlbuilder2');
const fs = require('fs');

exports.generateXML = (data, filePath) => {
  return new Promise((resolve, reject) => {
    const xml = create({ version: '1.0' })
      .ele('formular')
        .ele('nume').txt(data.nume).up()
        .ele('cnp').txt(data.cnp).up()
        .ele('suma').txt(data.suma.toFixed(2)).up()
        .ele('tva').txt(data.tva.toFixed(2)).up()
        .ele('total').txt(data.total.toFixed(2)).up()
      .end({ prettyPrint: true });

    fs.writeFile(filePath, xml, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
};
