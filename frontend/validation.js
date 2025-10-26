// validation.js

/**
 * Validează câmpurile formularului înainte de trimitere
 * @returns {boolean} true dacă formularul e valid, altfel false
 */
function valideazaFormular() {
  const nume = document.getElementById("nume").value.trim();
  const cnp = document.getElementById("cnp").value.trim();
  const suma = parseFloat(document.getElementById("suma").value);
  const tva = parseFloat(document.getElementById("tva").value);
  const messageBox = document.getElementById("message");

  messageBox.textContent = "";
  messageBox.classList.remove("error", "success");

  // ✅ Verificare nume
  const regexNume = /^[A-Za-zĂÂÎȘȚăâîșț\s'-]+$/;
  if (!nume || !regexNume.test(nume)) {
    afiseazaEroare("Introduceți un nume valid (doar litere și spații).");
    return false;
  }

  // ✅ Verificare CNP (13 cifre)
  const regexCNP = /^\d{13}$/;
  if (!regexCNP.test(cnp)) {
    afiseazaEroare("CNP-ul trebuie să conțină exact 13 cifre.");
    return false;
  }

  // ✅ Verificare sumă
  if (isNaN(suma) || suma <= 0) {
    afiseazaEroare("Introduceți o sumă pozitivă.");
    return false;
  }

  // ✅ Verificare TVA
  if (isNaN(tva) || tva < 0 || tva > 100) {
    afiseazaEroare("TVA-ul trebuie să fie între 0 și 100%.");
    return false;
  }

  return true; // toate câmpurile sunt valide

  // === Funcție internă pentru afișare erori ===
  function afiseazaEroare(msg) {
    messageBox.textContent = msg;
    messageBox.classList.add("error");
  }
}
