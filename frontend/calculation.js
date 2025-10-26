// calculations.js

document.addEventListener("DOMContentLoaded", () => {
  const sumaInput = document.getElementById("suma");
  const tvaInput = document.getElementById("tva");
  const totalInput = document.getElementById("total");

  /**
   * Calculează automat totalul pe baza sumei și TVA-ului.
   * Formula: total = suma + (suma * tva / 100)
   */
  function calculeazaTotal() {
    const suma = parseFloat(sumaInput.value) || 0;
    const tva = parseFloat(tvaInput.value) || 0;

    if (suma < 0 || tva < 0) {
      totalInput.value = "Valori invalide";
      totalInput.style.color = "red";
      return;
    }

    const total = suma + (suma * tva / 100);
    totalInput.value = total.toFixed(2);
    totalInput.style.color = "black";
  }

  // Actualizare automată atunci când se schimbă suma sau TVA
  sumaInput.addEventListener("input", calculeazaTotal);
  tvaInput.addEventListener("input", calculeazaTotal);

  // Inițializare cu valorile curente
  calculeazaTotal();
});
