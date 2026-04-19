// Load transactions from LocalStorage if available, otherwise use initial sample data
const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));

let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [
    { id: 1, date: '2026-04-10', desc: 'Fruits', cat: 'Food', amt: -10.00 },
    { id: 2, date: '2026-04-12', desc: 'Phone', cat: 'Utilities', amt: -200.00 },
    { id: 3, date: '2026-04-15', desc: 'Bus Ticket', cat: 'Travel', amt: -20.00 },
    { id: 4, date: '2026-04-18', desc: 'Video Game', cat: 'Entertainment', amt: -50.00 }
];

// Function to save the current transactions array to the browser's LocalStorage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Populate Table
const tableBody = document.getElementById('transaction-list');
let spendingChart;
const categoriesList = ['General', 'Food', 'Utilities', 'Travel', 'Entertainment', 'Transport', 'Salary', 'Shopping', 'Housing', 'Other'];
const colors = ['#6c757d', '#dc3545', '#ffc107', '#28a745', '#007bff', '#17a2b8', '#6610f2', '#e83e8c', '#fd7e14', '#20c997'];

// --- Chart Implementation ---

// Initialize the Doughnut Chart for spending visualization
function initChart() {
    const ctx = document.getElementById('spendingChart').getContext('2d');
    spendingChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categoriesList,
            datasets: [{
                // Initially empty, will be populated by updateChart()
                data: new Array(categoriesList.length).fill(0),
                backgroundColor: colors,
                hoverOffset: 4,
                cutout: '70%'
            }]
        },
        options: {
            plugins: {
                legend: { 
                    position: 'right', // Display legend on the right
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                }
            }
        }
    });
}

// Update the chart data based on current expenses per category
function updateChart() {
    const data = categoriesList.map(cat => {
        // Calculate total expenses for each category (only negative amounts)
        return Math.abs(transactions.filter(t => t.cat === cat && t.amt < 0).reduce((acc, t) => acc + t.amt, 0));
    });
    
    if (spendingChart) {
        spendingChart.data.datasets[0].data = data;
        spendingChart.update();
    }
}

// --- Summary & Table Rendering ---

// Calculate and update the total income, total expenses, and remaining balance
function updateSummary() {
    const income = transactions.filter(t => t.amt > 0).reduce((acc, t) => acc + t.amt, 0);
    const expenses = transactions.filter(t => t.amt < 0).reduce((acc, t) => acc + t.amt, 0);
    const balance = income + expenses;

    // Update the UI with calculated values
    document.getElementById('total-income').innerText = `$${income.toFixed(2)}`;
    document.getElementById('total-expenses').innerText = `$${Math.abs(expenses).toFixed(2)}`;
    document.getElementById('remaining-balance').innerText = `$${balance.toFixed(2)}`;

    // Reflect changes in the chart
    updateChart();
}

// Clear and re-render the recent transactions table
function renderTable() {
    tableBody.innerHTML = ''; // Clear existing table body
    
    transactions.forEach(item => {
        // Determine formatting based on whether it is income (positive) or expense (negative)
        const sign = item.amt < 0 ? '-' : '';
        const colorClass = item.amt < 0 ? 'amt-neg' : 'amt-pos';
        const displayAmount = `${sign}$${Math.abs(item.amt).toFixed(2)}`;
        
        // Create table row HTML
        const row = `<tr>
            <td>${item.date || ''}</td>
            <td>${item.desc}</td>
            <td>${item.cat}</td>
            <td class="${colorClass}">${displayAmount}</td>
            <td>
                <button class="edit-btn" onclick="editTransaction(${item.id})">Edit</button>
                <button class="delete-btn" onclick="deleteTransaction(${item.id})">Delete</button>
            </td>
        </tr>`;
        
        tableBody.insertAdjacentHTML('beforeend', row);
    });
    
    // Update summary and chart after rendering table
    updateSummary();
}

// Remove a specific transaction by ID, update LocalStorage, and re-render
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    renderTable();
}

// Edit a transaction
function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;

    // Set form fields
    document.getElementById('title').value = transaction.desc;
    document.getElementById('amount').value = Math.abs(transaction.amt);
    document.getElementById('category').value = transaction.cat;
    
    if (transaction.date) {
        document.getElementById('date').value = transaction.date;
    } else {
        document.getElementById('date').value = '';
    }

    // Set type buttons
    if (transaction.amt > 0) {
        document.getElementById('income-btn').click();
    } else {
        document.getElementById('expense-btn').click();
    }

    // Remove from list so it can be updated
    deleteTransaction(id);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- Initial Setup ---
initChart(); // Draw chart
renderTable(); // Populate table and summary cards

let selectedType = 'income'; // Default transaction type

// --- Event Listeners ---

// Toggle between Income and Expense modes
const incomeBtn = document.getElementById('income-btn');
const expenseBtn = document.getElementById('expense-btn');

incomeBtn.onclick = () => {
    selectedType = 'income';
    incomeBtn.classList.add('active'); // Visually highlight the active button
    expenseBtn.classList.remove('active');
};

expenseBtn.onclick = () => {
    selectedType = 'expense';
    expenseBtn.classList.add('active'); // Visually highlight the active button
    incomeBtn.classList.remove('active');
};

// Handle Form Submission to add a new transaction
document.getElementById('transaction-form').onsubmit = function(e) {
    e.preventDefault(); // Prevent page reload

    // Fetch values from form inputs
    const title = document.getElementById('title').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    
    // Invert amount if it's an expense
    const displayAmount = selectedType === 'expense' ? -amount : amount;

    // Construct new transaction object
    const newTransaction = {
        id: Date.now(), // Generate a unique ID based on timestamp
        date: date,
        desc: title,
        cat: category,
        amt: displayAmount
    };

    // Add new transaction to the start of the list
    transactions.unshift(newTransaction);
    
    // Save to local storage and re-render the app
    updateLocalStorage();
    renderTable();

    // Reset Form fields
    this.reset();
};