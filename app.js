// State variables
let filteredData = [...RENTAL_DATA];
let barChartInstance = null;

// DOM Elements
const kpiTotalCost = document.getElementById('kpi-total-cost');
const kpiCarTypes = document.getElementById('kpi-car-types');
const kpiCities = document.getElementById('kpi-cities');
const tableBody = document.getElementById('table-body');

const filterCity = document.getElementById('filter-city');
const filterMonth = document.getElementById('filter-month');
const filterType = document.getElementById('filter-type');

/**
 * Initialize Dashboard
 */
function init() {
    populateFilters();
    updateDashboard();
    setupEventListeners();
}

/**
 * Populate filter dropdowns based on unique values in data
 */
function populateFilters() {
    const cities = [...new Set(RENTAL_DATA.map(item => item.city))].sort();
    const months = [...new Set(RENTAL_DATA.map(item => item.month))];
    const types = [...new Set(RENTAL_DATA.map(item => item.type))].sort();

    cities.forEach(city => {
        const option = new Option(city, city);
        filterCity.add(option);
    });

    months.forEach(month => {
        const option = new Option(month, month);
        filterMonth.add(option);
    });

    types.forEach(type => {
        const option = new Option(type, type);
        filterType.add(option);
    });
}

/**
 * Update all components of the dashboard
 */
function updateDashboard() {
    applyFilters();
    renderKPIs();
    renderTable();
    renderChart();
}

/**
 * Apply selected filters to the dataset
 */
function applyFilters() {
    const city = filterCity.value;
    const month = filterMonth.value;
    const type = filterType.value;

    filteredData = RENTAL_DATA.filter(item => {
        const cityMatch = city === 'all' || item.city === city;
        const monthMatch = month === 'all' || item.month === month;
        const typeMatch = type === 'all' || item.type === type;
        return cityMatch && monthMatch && typeMatch;
    });
}

/**
 * Calculate and display KPIs
 */
function renderKPIs() {
    const totalCost = filteredData.reduce((sum, item) => sum + item.cost, 0);
    const uniqueTypes = new Set(filteredData.map(item => item.model)).size;
    const uniqueCities = new Set(filteredData.map(item => item.city)).size;

    kpiTotalCost.textContent = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(totalCost);

    kpiCarTypes.textContent = `${uniqueTypes} Model`;
    kpiCities.textContent = `${uniqueCities} Kota`;
}

/**
 * Render the top rentals table
 */
function renderTable() {
    tableBody.innerHTML = '';

    // Sort by cost descending for "Top Rentals"
    const sorted = [...filteredData].sort((a, b) => b.cost - a.cost);

    sorted.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="row-highlight">${item.model}</td>
            <td>${item.type}</td>
            <td>${item.city}</td>
            <td>${item.duration} Hari</td>
            <td>Rp ${item.cost.toLocaleString('id-ID')}</td>
            <td><span class="status-badge">${item.duration > 3 ? 'High Yield' : 'Regular'}</span></td>
        `;
        tableBody.appendChild(row);
    });

    if (filteredData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px; color: #64748b;">Tidak ada data ditemukan</td></tr>';
    }
}

/**
 * Render the bar chart using Chart.js
 */
function renderChart() {
    const ctx = document.getElementById('barChart').getContext('2d');

    // Group data by type for the chart
    const typeGroups = {};
    filteredData.forEach(item => {
        if (!typeGroups[item.type]) typeGroups[item.type] = 0;
        typeGroups[item.type] += item.duration;
    });

    const labels = Object.keys(typeGroups);
    const values = Object.values(typeGroups);

    // Destroy existing chart instance if it exists
    if (barChartInstance) {
        barChartInstance.destroy();
    }

    barChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Durasi (Hari)',
                data: values,
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                borderColor: '#3b82f6',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#94a3b8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' }
                }
            }
        }
    });
}

/**
 * Listen for UI changes
 */
function setupEventListeners() {
    filterCity.addEventListener('change', updateDashboard);
    filterMonth.addEventListener('change', updateDashboard);
    filterType.addEventListener('change', updateDashboard);
}

// Start application
document.addEventListener('DOMContentLoaded', init);
