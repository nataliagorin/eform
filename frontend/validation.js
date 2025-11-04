// validation.js

document.addEventListener("DOMContentLoaded", () => {
  const tipPersoana = document.getElementById("tipPersoana"); // Dropdown for person type
  const campuriFizica = document.getElementById("campuriFizica"); // Fields for individual
  const campuriJuridica = document.getElementById("campuriJuridica"); // Fields for legal entity
  const formContent = document.getElementById("formContent"); // The main form container

  const tipPlata = document.getElementById("tipPlata"); // Dropdown for tax type
  const tvaInput = document.getElementById("tva"); // TVA input field
  const tvaContainer = document.getElementById("tvaContainer"); // Container for the TVA field
  const totalContainer = document.getElementById("totalContainer"); // Container for the Total field
  const paymentAmountContainer = document.getElementById("paymentAmountContainer"); // Container for amount fields

  const taxeFaraTVA = ["impozit_venit", "impozit_cladire", "impozit_teren", "taxa_auto"];

  // IBAN Validation
  const platitorIBANInput = document.getElementById("platitorIBAN");
  const beneficiarIBANInput = document.getElementById("beneficiarIBAN");
  const cnpInput = document.getElementById("cnp");
  const cuiInput = document.getElementById("cui");
  const telefonInput = document.getElementById("telefon");
  const agreementCheckbox = document.getElementById("agreement");
  const submitButton = document.getElementById("submitBtn");


  tipPersoana.addEventListener("change", function() {
    // Show the rest of the form if a selection is made
    if (this.value) {
      formContent.classList.remove("hidden");
    } else {
      formContent.classList.add("hidden");
    }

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

  tipPlata.addEventListener("change", function() {
    const totalInput = document.getElementById("total");
    const sumaInput = document.getElementById("suma");

    // Show or hide the amount fields container based on selection
    if (this.value) {
      paymentAmountContainer.classList.remove("hidden");
    } else {
      paymentAmountContainer.classList.add("hidden");
    }

    if (taxeFaraTVA.includes(this.value)) {
      // If the selected tax is VAT-exempt
      tvaInput.value = 0; // Set TVA to 0
      tvaContainer.classList.add("hidden"); // Hide the TVA field
      totalContainer.classList.add("md:col-span-2"); // Center the total field
      tvaInput.required = false; // It's no longer required
    } else {
      // If the tax might have VAT
      tvaInput.value = 21; // Reset to default value
      tvaContainer.classList.remove("hidden"); // Show the TVA field
      totalContainer.classList.remove("md:col-span-2"); // Remove centering
      tvaInput.required = true; // It is required
    }
    // Trigger recalculation of the total
    sumaInput.dispatchEvent(new Event('input'));
  });

  function validateField(inputElement, hintElement, regex) {
    const value = inputElement.value.trim();

    // Remove previous validation styles
    inputElement.classList.remove("border-red-500", "border-green-500");
    hintElement.classList.add("hidden");

    if (value === "") {
      // If empty, don't show validation state
      return;
    }

    if (regex.test(value)) {
      // Valid
      inputElement.classList.add("border-green-600");
    } else {
      // Invalid
      inputElement.classList.add("border-red-600");
      hintElement.classList.remove("hidden");
    }
  }

  function validateCUI(inputElement, hintElement) {
    const value = inputElement.value.trim();
    const cuiRegex = /^[0-9]{2,10}$/;

    inputElement.classList.remove("border-red-500", "border-green-500");
    hintElement.classList.add("hidden");

    if (value === "") return;

    if (!cuiRegex.test(value)) {
      inputElement.classList.add("border-red-600");
      hintElement.textContent = "CUI-ul trebuie să conțină între 2 și 10 cifre.";
      hintElement.classList.remove("hidden");
      return;
    }

    const controlKey = "753217532";
    const cuiDigits = value.slice(0, -1);
    const controlDigit = parseInt(value.slice(-1), 10);
    let sum = 0;

    for (let i = cuiDigits.length - 1; i >= 0; i--) {
      sum += parseInt(cuiDigits[i], 10) * parseInt(controlKey[controlKey.length - 1 - (cuiDigits.length - 1 - i)], 10);
    }

    const calculatedControl = (sum * 10) % 11 === 10 ? 0 : (sum * 10) % 11;

    validateField(inputElement, hintElement, calculatedControl === controlDigit, "CUI invalid (cifra de control nu corespunde).");
  }

  // Add real-time validation listeners
  const ibanRegex = /^RO\d{2}[A-Z]{4}[A-Z0-9]{16}$/i;
  const cnpRegex = /^[0-9]{13}$/;
  const telefonRegex = /^[0-9]{10}$/;

  platitorIBANInput.addEventListener("input", () => validateField(platitorIBANInput, document.getElementById('platitorIBANHint'), ibanRegex));
  beneficiarIBANInput.addEventListener("input", () => validateField(beneficiarIBANInput, document.getElementById('beneficiarIBANHint'), ibanRegex));
  cnpInput.addEventListener("input", () => validateField(cnpInput, document.getElementById('cnpHint'), cnpRegex));
  cuiInput.addEventListener("input", () => validateCUI(cuiInput, document.getElementById('cuiHint')));
  telefonInput.addEventListener("input", () => validateField(telefonInput, document.getElementById('telefonHint'), telefonRegex));

  agreementCheckbox.addEventListener("change", function() {
    if (this.checked) {
      submitButton.disabled = false;
      submitButton.classList.remove("bg-violet-400", "cursor-not-allowed");
      submitButton.classList.add("bg-violet-600", "hover:bg-violet-700");
    } else {
      submitButton.disabled = true;
      submitButton.classList.add("bg-violet-400", "cursor-not-allowed");
      submitButton.classList.remove("bg-violet-600", "hover:bg-violet-700");
    }
  });
});
