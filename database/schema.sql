-- Create table with updated schema
CREATE TABLE IF NOT EXISTS formular (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tip_persoana TEXT NOT NULL,
    nume TEXT NOT NULL,
    cnp TEXT,
    cui TEXT,
    nr_reg_com TEXT,
    platitor_iban TEXT NOT NULL,
    email TEXT NOT NULL,
    telefon TEXT NOT NULL,
    adresa TEXT NOT NULL,
    tip_plata TEXT NOT NULL,
    an_fiscal INTEGER NOT NULL,
    suma REAL NOT NULL,
    tva REAL NOT NULL,
    total REAL NOT NULL,
    beneficiar_nume TEXT NOT NULL,
    beneficiar_cui TEXT NOT NULL,
    beneficiar_iban TEXT NOT NULL,
    pdf_path TEXT,
    xml_path TEXT,
    data_trimiterii DATETIME DEFAULT CURRENT_TIMESTAMP
);
