// Global chart instance
let chartInstance = null;

// Function to fetch data from our backend
async function fetchFundData(fundCode) {
    try {
        const response = await fetch(`http://localhost:3000/api/fund/${fundCode}`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        console.log('Fetched data:', data);
        updateDashboard(data);
    } catch (error) {
        console.error('Error fetching fund data:', error);
        document.getElementById('fundName').textContent = 'Error loading data';
    }
}

// Format number with Turkish locale
function formatNumber(number, decimals = 2) {
    if (number === null || number === undefined) return '-';
    try {
        return new Intl.NumberFormat('tr-TR', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(number);
    } catch (error) {
        console.error('Error formatting number:', number, error);
        return '-';
    }
}

// Function to update the dashboard with fund data
function updateDashboard(fundData) {
    if (!fundData) {
        console.error('No fund data received');
        return;
    }

    try {
        // Update header
        document.getElementById('fundName').textContent = fundData.fundName || 'N/A';
        
        // Update cards
        document.getElementById('lastPrice').textContent = formatNumber(fundData.lastPrice, 6);
        document.getElementById('dailyReturn').textContent = `%${formatNumber(fundData.dailyReturn, 4)}`;
        document.getElementById('totalValue').textContent = formatNumber(fundData.totalValue, 2);
        document.getElementById('investorCount').textContent = formatNumber(fundData.investorCount, 0);

        // Update chart if returns data exists
        if (fundData.returns) {
            // Wrap chart creation in a try-catch block
            try {
                createReturnsChart(fundData.returns);
            } catch (chartError) {
                console.error('Error creating chart:', chartError);
            }
        }
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

// Function to create the returns chart
function createReturnsChart(returns) {
    if (!returns) return;

    const canvas = document.getElementById('returnsChart');
    if (!canvas) {
        console.error('Canvas element not found');
        return;
    }

    const ctx = canvas.getContext('2d');
    
    // Safety check for Chart existence
    if (typeof Chart === 'undefined') {
        console.error('Chart.js not loaded');
        return;
    }
    
    // Destroy existing chart if it exists
    if (chartInstance && typeof chartInstance.destroy === 'function') {
        chartInstance.destroy();
    }
    
    try {
        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['1 Ay', '3 Ay', '6 Ay', '1 Yıl'],
                datasets: [{
                    label: 'Getiri (%)',
                    data: [
                        returns.oneMonth,
                        returns.threeMonths,
                        returns.sixMonths,
                        returns.oneYear
                    ],
                    backgroundColor: '#2563eb',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Dönemsel Getiriler'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return `%${value}`;
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error creating new chart:', error);
    }
}

// Make sure DOM is fully loaded before initializing
window.addEventListener('load', () => {
    console.log('Page fully loaded, starting data fetch...');
    
    // Initial fetch
    fetchFundData('PPN');
    
    // Refresh every 5 minutes
    setInterval(() => {
        fetchFundData('PPN');
    }, 5 * 60 * 1000);
});