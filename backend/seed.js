// seed.js
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const shortid = require('shortid');
const path = require('path');

const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

// Inițializează baza de date cu o structură goală dacă nu există
// La fiecare rulare, golim datele vechi pentru un set de date proaspăt!
console.log('Se șterg datele vechi...');
db.set('plati', []).write();

console.log('Se populează baza de date cu date de test...');

// Vom face unele plăți mult mai frecvente
const tipuriPlata = [
    'amenzi_circulatie', 'amenzi_circulatie', 'amenzi_circulatie', // Frecvență 3x
    'taxa_loc_parcare', 'taxa_loc_parcare', // Frecvență 2x
    'taxa_salubrizare', 'taxa_salubrizare', // Frecvență 2x
    'impozit_pe_cladire', 
    'impozit_pe_teren', 
    'impozit_auto' 
];

const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomAmount = (min, max) => (Math.random() * (max - min) + min);

const generateRandomDate = (start, end) => {
    // 75% șanse să genereze o dată în trecut (2023-2024)
    if (Math.random() < 0.75) {
        return new Date(start.getTime() + Math.random() * (new Date('2024-12-31').getTime() - start.getTime()));
    }
    // 25% șanse pentru o dată viitoare (până la finalul lui 2025)
    return new Date(new Date('2025-01-01').getTime() + Math.random() * (end.getTime() - new Date('2025-01-01').getTime()));
};

const platiDeAdaugat = [];
const NUMAR_PLATI = 500; // Am mărit numărul de înregistrări

for (let i = 0; i < NUMAR_PLATI; i++) {
    const tip = getRandomElement(tipuriPlata);
    let suma;

    // 60% din plăți vor fi de valoare mică, pentru a face histograma mai vizibilă
    if (Math.random() < 0.6) {
        suma = getRandomAmount(50, 499);
    } else {
        // Restul de 40% vor avea valori mai mari
        if (tip.includes('impozit')) {
            suma = getRandomAmount(800, 2500);
        } else if (tip.includes('amenzi')) {
            suma = getRandomAmount(500, 1500);
        } else {
            suma = getRandomAmount(500, 1000);
        }
    }

    const dataPlatii = generateRandomDate(new Date(2023, 0, 1), new Date(2025, 11, 31));

    platiDeAdaugat.push({
        id: shortid.generate(),
        tip_plata: tip,
        suma: parseFloat(suma.toFixed(2)),
        tipPersoana: Math.random() < 0.7 ? 'fizica' : 'juridica', // 70% fizica, 30% juridica
        anFiscal: new Date(dataPlatii).getFullYear(), // Extrage anul din data plății
        data_platii: dataPlatii,
        nume: 'Utilizator Test', // Date statice pentru simplitate
        email: `test${i}@example.com`
    });
}

// Adaugă toate plățile generate în baza de date
const platiExistente = db.get('plati').value();
db.get('plati').push(...platiDeAdaugat).write();

console.log(`--------------------------------------------------`);
console.log(`Success! ✅ Au fost adăugate ${NUMAR_PLATI} plăți noi în db.json.`);
console.log(`Acum poți reporni serverul ('node app.js') și accesa raportul.`);
console.log(`--------------------------------------------------`);