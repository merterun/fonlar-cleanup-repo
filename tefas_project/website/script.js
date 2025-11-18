// Function to format numbers with Turkish locale
function formatNumber(number, decimals = 2) {
    if (number === null || number === undefined) return '-';
    return new Intl.NumberFormat('tr-TR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    }).format(number);
}

// Global chart instance
let chartInstance = null;

// Function to update the dashboard with fund data
function updateDashboard(data) {
    console.log('Updating dashboard with:', data);
    try {
        document.getElementById('fundName').textContent = data.title || 'Fund Dashboard';
        document.getElementById('lastPrice').textContent = formatNumber(data.price, 6);
        document.getElementById('marketCap').textContent = formatNumber(data.market_cap, 2);
        document.getElementById('investors').textContent = formatNumber(data.number_of_investors, 0);
        
        // Update return rates
        document.getElementById('monthlyReturn').textContent = `%${formatNumber(data.returns.monthly, 6)}`;
        document.getElementById('quarterlyReturn').textContent = `%${formatNumber(data.returns.quarterly, 6)}`;
        document.getElementById('halfYearlyReturn').textContent = `%${formatNumber(data.returns.half_yearly, 6)}`;
        document.getElementById('yearlyReturn').textContent = `%${formatNumber(data.returns.yearly, 6)}`;

        // Update chart
        updateChart({
            dates: data.dates,
            prices: data.prices
        });
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

// Function to create/update the chart
function updateChart(data) {
    const ctx = document.getElementById('fundChart').getContext('2d');
    
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.dates,
            datasets: [{
                label: 'Fund Price (TL)',
                data: data.prices,
                borderColor: '#2563eb',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Fund Price History'
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}

// Function to fetch fund data
async function fetchFundData() {
    const fundCode = document.getElementById('fundCode').value;
    
    try {
        console.log('Fetching fund data...');
        const response = await fetch('./fund_data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Received data:', data);
        updateDashboard(data);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('fundName').textContent = 'Error loading fund data';
    }
}

// Initial fetch when page loads
document.addEventListener('DOMContentLoaded', () => {
    fetchFundData();
});