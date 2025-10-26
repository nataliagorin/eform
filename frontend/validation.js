// validation.js

document.addEventListener("DOMContentLoaded", () => {
  const tipPersoana = document.getElementById("tipPersoana");
  const campuriFizica = document.getElementById("campuriFizica");
  const campuriJuridica = document.getElementById("campuriJuridica");

  tipPersoana.addEventListener("change", function() {
    if (this.value === "juridica") {
      campuriFizica.classList.add("hidden");
      campuriJuridica.classList.remove("hidden");
      
      // Update required fields
      document.getElementById("nume").required = false;
      document.getElementById("cnp").required = false;
      document.getElementById("denumire").required = true;
      document.getElementById("cui").required = true;
      document.getElementById("nrRegCom").required = true;
    } else {
      campuriFizica.classList.remove("hidden");
      campuriJuridica.classList.add("hidden");
      
      // Update required fields
      document.getElementById("nume").required = true;
      document.getElementById("cnp").required = true;
      document.getElementById("denumire").required = false;
      document.getElementById("cui").required = false;
      document.getElementById("nrRegCom").required = false;
    }
  });
});
