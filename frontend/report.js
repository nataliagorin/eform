document.addEventListener('DOMContentLoaded', async () => {
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const errorMessage = document.getElementById('errorMessage');
    const dataContainer = document.getElementById('dataContainer');

    try {
        // 1. Fetch data from the backend
        const response = await fetch('http://localhost:3000/api/report');
        if (!response.ok) {
            throw new Error(`Eroare de la server: ${response.statusText}`);
        }
        const data = await response.json();

        // 2. Populate summary
        document.getElementById('totalPayments').textContent = data.summary.totalPayments;
        document.getElementById('totalAmount').textContent = `${data.summary.totalAmount.toLocaleString('ro-RO', { minimumFractionDigits: 2 })} lei`;

        // 3. Set chart image source
        document.getElementById('chartImage').src = data.chartUrl;

        // 4. Populate details table
        const tableBody = document.getElementById('detailsTableBody');
        tableBody.innerHTML = ''; // Clear any existing content

        if (data.details.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="3" class="text-center py-4">Nu există date de afișat.</td></tr>';
        } else {
            data.details.forEach(row => {
                const tr = document.createElement('tr');
                tr.className = 'border-b hover:bg-gray-50';
                tr.innerHTML = `
                    <td class="py-3 px-4 font-medium">${formatTipPlata(row.tip_plata)}</td>
                    <td class="py-3 px-4 text-right">${row.numar_plati}</td>
                    <td class="py-3 px-4 text-right font-semibold">${row.suma_totala.toLocaleString('ro-RO', { minimumFractionDigits: 2 })}</td>
                `;
                tableBody.appendChild(tr);
            });
        }

        // 5. Show data and hide loading indicator
        loadingState.classList.add('hidden');
        dataContainer.classList.remove('hidden');

    } catch (error) {
        console.error('Failed to load report data:', error);
        errorMessage.textContent = `A apărut o eroare la încărcarea raportului: ${error.message}`;
        loadingState.classList.add('hidden');
        errorState.classList.remove('hidden');
    }
});

function formatTipPlata(tip) {
    if (!tip) return 'N/A';
    return tip
        .replace(/_/g, ' ') // Înlocuiește _ cu spațiu
        .replace(/\b\w/g, char => char.toUpperCase()); // Prima literă a fiecărui cuvânt mare
}