// formController.js

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("taxForm");
  const messageBox = document.getElementById("message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    await submitFormData();
  });

  async function submitFormData() {
    const tipPersoana = document.getElementById("tipPersoana").value;
    
    // Simple validation first
    if (!tipPersoana) {
      messageBox.textContent = "Selectați tipul persoanei!";
      messageBox.classList.add("error");
      return;
    }

    const suma = parseFloat(document.getElementById("suma").value) || 0;
    const tva = parseFloat(document.getElementById("tva").value) || 0;
    const calculatedTotal = suma + (suma * tva / 100);

    const data = {
      tipPersoana,
      platitorIBAN: document.getElementById("platitorIBAN").value.trim(),
      email: document.getElementById("email").value.trim(),
      telefon: document.getElementById("telefon").value.trim(),
      adresa: document.getElementById("adresa").value.trim(),
      tipPlata: document.getElementById("tipPlata").value,
      anFiscal: document.getElementById("anFiscal").value,
      suma: suma,
      tva: tva,
      total: calculatedTotal,
      // Add beneficiary fields
      beneficiarNume: document.getElementById("beneficiarNume").value.trim(),
      beneficiarCUI: document.getElementById("beneficiarCUI").value.trim(),
      beneficiarIBAN: document.getElementById("beneficiarIBAN").value.trim(),
    };

    // Add person-specific fields
    if (tipPersoana === "fizica") {
      data.nume = document.getElementById("nume").value.trim();
      data.cnp = document.getElementById("cnp").value.trim();
    } else {
      data.nume = document.getElementById("denumire").value.trim();
      data.cui = document.getElementById("cui").value.trim();
      data.nrRegCom = document.getElementById("nrRegCom").value.trim();
    }

    try {
      messageBox.textContent = "Se trimit datele...";
      messageBox.classList.remove("error");
      messageBox.classList.add("success");

      console.log("Sending data:", data);

      const response = await fetch("http://localhost:3000/api/formular", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (response.ok) {
        localStorage.setItem("formularData", JSON.stringify(data));
        messageBox.textContent = "Datele au fost trimise cu succes! 🎉";
        
        setTimeout(() => {
          window.location.href = "submit.html";
        }, 1500);
      } else {
        throw new Error(result.message || "Eroare la trimitere!");
      }
    } catch (err) {
      console.error("Error:", err);
      messageBox.textContent = `Eroare: ${err.message}`;
      messageBox.classList.add("error");
      messageBox.classList.remove("success");
    }
  }
});
