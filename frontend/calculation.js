// Remove module pattern and simplify for direct execution
document.addEventListener("DOMContentLoaded", () => {
  const sumaInput = document.getElementById("suma");
  const tvaInput = document.getElementById("tva");
  const totalInput = document.getElementById("total");

  function calculeazaTotal() {
    const suma = parseFloat(sumaInput.value) || 0;
    const tva = parseFloat(tvaInput.value) || 0;

    if (suma < 0 || tva < 0) {
      totalInput.value = "Valori invalide";
      return;
    }

    const total = suma + (suma * tva / 100);
    
    // Format the number with commas for thousands and keep two decimal places.
    totalInput.value = total.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Add event listeners
  sumaInput.addEventListener("input", calculeazaTotal);
  tvaInput.addEventListener("input", calculeazaTotal);

  // Calculate initial total
  calculeazaTotal();
});
