const db = require('./database'); // Use the shared database instance

exports.generateReport = async (req, res) => {
  try {
    // --- Analiza Generală (existentă) ---
    const plati = db.get('plati').value();

    const detailsByPaymentType = Object.values(plati.reduce((acc, plata) => {
      if (!acc[plata.tip_plata]) {
        acc[plata.tip_plata] = { tip_plata: plata.tip_plata, numar_plati: 0, suma_totala: 0 };
      }
      acc[plata.tip_plata].numar_plati += 1;
      acc[plata.tip_plata].suma_totala += plata.suma;
      return acc;
    }, {}));

    const totalPayments = plati.length;
    const totalAmount = plati.reduce((sum, plata) => sum + plata.suma, 0);
    
    const mainChartData = {
      type: 'bar',
      data: {
        labels: detailsByPaymentType.map(row => row.tip_plata.replace(/_/g, ' ')),
        datasets: [{
          label: 'Suma Totala (lei)',
          data: detailsByPaymentType.map(row => row.suma_totala),
          backgroundColor: 'rgba(76, 110, 245, 0.8)',
          borderColor: 'rgba(76, 110, 245, 1)',
          borderWidth: 1
        }]
      }
    };

    // --- Analiza 1: Ponderea plăților după anul 2024 ---
    const cutoffDate = new Date('2024-01-01');
    const platiInainteDe2024 = plati.filter(p => new Date(p.data_platii) < cutoffDate).length;
    const platiDupa2024 = totalPayments - platiInainteDe2024;
    const procentajInainteDe2024 = totalPayments > 0 ? (platiInainteDe2024 / totalPayments) * 100 : 0;

    const yearChartData = {
      type: 'pie',
      data: {
        labels: ['Înainte de 2024', '2024 și după'],
        datasets: [{
          data: [platiInainteDe2024, platiDupa2024],
          backgroundColor: ['#A5B4FC', '#34D399']
        }]
      },
      options: {
        responsive: true,
        plugins: { title: { display: true, text: 'Ponderea plăților după an' } }
      }
    };

    // --- Analiza 2: Distribuția sumelor plătite ---
    const amountDistribution = {
      'Sub 500 lei': 0,
      '500 - 1500 lei': 0,
      'Peste 1500 lei': 0
    };

    plati.forEach(p => {
      if (p.suma < 500) {
        amountDistribution['Sub 500 lei']++;
      } else if (p.suma >= 500 && p.suma <= 1500) {
        amountDistribution['500 - 1500 lei']++;
      } else {
        amountDistribution['Peste 1500 lei']++;
      }
    });

    const amountChartData = {
      type: 'bar',
      data: {
        labels: Object.keys(amountDistribution),
        datasets: [{
          label: 'Număr de plăți',
          data: Object.values(amountDistribution),
          backgroundColor: 'rgba(251, 191, 36, 0.8)',
          borderColor: 'rgba(251, 191, 36, 1)',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: { title: { display: true, text: 'Distribuția plăților după sumă' } }
      }
    };

    // --- Analiza 3: Distribuția numărului de plăți (Doughnut Chart) ---
    const doughnutChartData = {
      type: 'doughnut',
      data: {
        labels: detailsByPaymentType.map(row => row.tip_plata.replace(/_/g, ' ')),
        datasets: [{
          label: 'Număr de plăți',
          data: detailsByPaymentType.map(row => row.numar_plati),
          backgroundColor: [
            '#818CF8', '#FBBF24', '#34D399', '#F87171', '#60A5FA', '#A78BFA'
          ],
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        plugins: { title: { display: true, text: 'Distribuția nr. de plăți pe tip' } }
      }
    };

    // --- Analiza 4: Evoluția încasărilor lunare (Line Chart) ---
    const monthlyTotals = plati.reduce((acc, p) => {
      const month = new Date(p.data_platii).toISOString().slice(0, 7); // Format YYYY-MM
      if (!acc[month]) {
        acc[month] = 0;
      }
      acc[month] += p.suma;
      return acc;
    }, {});

    const sortedMonths = Object.keys(monthlyTotals).sort();
    const lineChartData = {
      type: 'line',
      data: {
        labels: sortedMonths,
        datasets: [{
          label: 'Încasări lunare (lei)',
          data: sortedMonths.map(month => monthlyTotals[month]),
          fill: false,
          borderColor: '#F87171',
          tension: 0.1
        }]
      },
      options: {
        responsive: true,
        plugins: { title: { display: true, text: 'Evoluția încasărilor lunare' } }
      }
    };

    // --- Analiza 5: Distribuția plăților după tipul de persoană (Doughnut Chart) ---
    const paymentsByPersonType = plati.reduce((acc, p) => {
      const type = p.tipPersoana || 'Necunoscut'; // Fallback if data is missing
      if (!acc[type]) {
        acc[type] = 0;
      }
      acc[type]++;
      return acc;
    }, {});

    const personTypeChartData = {
      type: 'doughnut',
      data: {
        labels: Object.keys(paymentsByPersonType),
        datasets: [{
          label: 'Număr de plăți',
          data: Object.values(paymentsByPersonType),
          backgroundColor: ['#60A5FA', '#F87171'], // Blue for fizica, Red for juridica
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        plugins: { title: { display: true, text: 'Distribuția plăților după tipul de persoană' } }
      }
    };

    // --- Analiza 6: Total încasări pe an fiscal (Bar Chart) ---
    const paymentsByFiscalYear = plati.reduce((acc, p) => {
      const year = p.anFiscal || 'Necunoscut'; // Fallback if data is missing
      if (!acc[year]) {
        acc[year] = 0;
      }
      acc[year] += p.suma;
      return acc;
    }, {});

    const sortedFiscalYears = Object.keys(paymentsByFiscalYear).sort();
    const fiscalYearChartData = {
      type: 'bar',
      data: {
        labels: sortedFiscalYears,
        datasets: [{
          label: 'Suma Totală (lei)',
          data: sortedFiscalYears.map(year => paymentsByFiscalYear[year]),
          backgroundColor: '#34D399', // Green
          borderColor: '#10B981',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: { title: { display: true, text: 'Total încasări pe an fiscal' } }
      }
    };

    // --- Trimitem toate datele ca JSON ---
    res.status(200).json({
      summary: { totalPayments, totalAmount },
      details: detailsByPaymentType,
      charts: {
        main: mainChartData,
        byYear: yearChartData,
        byAmount: amountChartData,
        doughnut: doughnutChartData,
        line: lineChartData,
        personType: personTypeChartData, // Noul grafic
        fiscalYear: fiscalYearChartData  // Noul grafic
      }
    });
  } catch (err) {
    console.error('Error generating report:', err);
    res.status(500).json({ message: 'Eroare la generarea raportului.' });
  }
};
