
let salesChartInstance = null;

async function loadDashboard() {
    try {
        const response = await fetch('/api/dashboard');

        if (!response.ok) {
            throw new Error("Dashboard API failed");
        }

        const data = await response.json();

        document.getElementById('totalCustomers').innerText =
            data.totalCustomers;

        document.getElementById('totalProducts').innerText =
            data.totalProducts;

        document.getElementById('totalOrders').innerText =
            data.totalOrders;

        document.getElementById('totalSales').innerText =
            '₹' + Number(data.totalSales).toLocaleString('en-IN');

        document.getElementById('orderStatus').innerHTML =
            data.orderStatus.map(item => `
                <p>
                    <strong>${item.status}</strong> -
                    ${item.orderCount} Orders -
                    ₹${Number(item.revenue).toLocaleString('en-IN')}
                </p>
            `).join('');

        document.getElementById('topCustomers').innerHTML =
            data.topCustomers.map((item, index) => `
                <p>
                    ${index + 1}. ${item.name} -
                    ${item.totalOrders} Orders -
                    ₹${Number(item.totalSpent).toLocaleString('en-IN')}
                </p>
            `).join('');

        document.getElementById('lowStock').innerHTML =
            data.lowStock.length === 0
                ? '<p>No Low Stock Products</p>'
                : data.lowStock.map(item => `
                    <p>${item.name} - Quantity: ${item.quantity}</p>
                `).join('');

        // Sales Chart
        const chartMessage = document.getElementById('chartMessage');

        if (typeof Chart === 'undefined') {
            chartMessage.innerText =
                'Chart.js load aagala. Internet connection check pannunga.';
            return;
        }

        const ctx = document.getElementById('salesChart');

        if (salesChartInstance) {
            salesChartInstance.destroy();
        }

        salesChartInstance = new Chart(ctx, {
            type: 'bar',

            data: {
                labels: data.monthlySales.map(item => item.month),

                datasets: [{
                    label: 'Monthly Sales (₹)',

                    data: data.monthlySales.map(item =>
                        Number(item.sales)
                    ),

                    backgroundColor: '#3498db',
                    borderRadius: 8
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: true
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });

    } catch (error) {
        console.log(error);
        alert('Dashboard load aagala. Server check pannunga.');
    }
}

loadDashboard();
