// form.js

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("taxForm");
  const messageBox = document.getElementById("message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // prevenim reîncărcarea paginii

    // ✅ Verificăm dacă formularul e valid
    if (!valideazaFormular()) {
      return;
    }

    // 🔹 Colectăm datele
    const data = {
      nume: document.getElementById("nume").value.trim(),
      cnp: document.getElementById("cnp").value.trim(),
      suma: parseFloat(document.getElementById("suma").value),
      tva: parseFloat(document.getElementById("tva").value),
      total: parseFloat(document.getElementById("total").value),
    };

    // 🔹 Afișăm mesaj de încărcare
    messageBox.textContent = "Se trimit datele...";
    messageBox.classList.remove("error");
    messageBox.classList.add("success");

    try {
      // 🔹 Trimitem datele către backend
      const response = await fetch("http://localhost:3000/api/formular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        messageBox.textContent = "Datele au fost trimise cu succes! 🎉";

        // Salvăm datele local pentru afișarea în submit.html
        localStorage.setItem("formularData", JSON.stringify(data));

        // Redirecționăm către pagina de confirmare
        setTimeout(() => {
          window.location.href = "submit.html";
        }, 1500);
      } else {
        throw new Error(result.message || "Eroare la trimiterea datelor!");
      }
    } catch (err) {
      console.error(err);
      messageBox.textContent = "Eroare la trimiterea formularului. Verificați conexiunea!";
      messageBox.classList.add("error");
      messageBox.classList.remove("success");
    }
  });
});
