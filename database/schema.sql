-- Crearea bazei de date pentru formular electronic

-- Tabel principal pentru stocarea formularelor trimise
CREATE TABLE IF NOT EXISTS formular (
    id INTEGER PRIMARY KEY AUTOINCREMENT,   -- ID unic pentru fiecare formular
    nume TEXT NOT NULL,                     -- Nume complet
    cnp TEXT NOT NULL,                       -- CNP (13 cifre)
    suma REAL NOT NULL,                      -- Suma introdusă de utilizator
    tva REAL NOT NULL,                       -- TVA procent
    total REAL NOT NULL,                     -- Total calculat (suma + TVA)
    pdf_path TEXT,                           -- Calea fișierului PDF generat
    xml_path TEXT,                           -- Calea fișierului XML generat
    data_trimiterii DATETIME DEFAULT CURRENT_TIMESTAMP  -- Data și ora trimiterii
);
