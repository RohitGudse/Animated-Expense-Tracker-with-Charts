        // Initialize variables and DOM elements
        let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
        let editingIndex = -1;

        // DOM Elements
        const expenseForm = document.getElementById('expenseForm');
        const expenseName = document.getElementById('expenseName');
        const expenseAmount = document.getElementById('expenseAmount');
        const expenseCategory = document.getElementById('expenseCategory');
        const expenseDate = document.getElementById('expenseDate');
        const expenseList = document.getElementById('expenseList');
        const clearAllBtn = document.getElementById('clearAllBtn');
        const scrollToFormBtn = document.getElementById('scrollToForm');

        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        expenseDate.value = today;

        // Initialize charts
        let categoryChart, monthlyChart, expenseTrendChart;

        // Initialize the application
        document.addEventListener('DOMContentLoaded', () => {
            renderExpenses();
            updateCharts();
            setupEventListeners();
            setupAnimations();
        });

        // Setup event listeners
        function setupEventListeners() {
            expenseForm.addEventListener('submit', handleSubmit);
            clearAllBtn.addEventListener('click', clearAllExpenses);
            scrollToFormBtn.addEventListener('click', () => {
                document.getElementById('expense-form').scrollIntoView({ behavior: 'smooth' });
                expenseName.focus();
            });
        }

        // Handle form submission
        function handleSubmit(e) {
            e.preventDefault();

            const expense = {
                id: editingIndex >= 0 ? expenses[editingIndex].id : Date.now(),
                name: expenseName.value.trim(),
                amount: parseFloat(expenseAmount.value),
                category: expenseCategory.value,
                date: expenseDate.value
            };

            if (editingIndex >= 0) {
                // Update existing expense
                expenses[editingIndex] = expense;
                editingIndex = -1;
                document.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-plus-circle"></i> Add Expense';
            } else {
                // Add new expense
                expenses.push(expense);

                // Animation for new expense
                const expenseItem = document.createElement('li');
                expenseItem.className = 'expense-item';
                expenseItem.style.animation = 'slideIn 0.5s ease-out';
                expenseItem.innerHTML = createExpenseHTML(expense, expenses.length - 1);
                expenseList.prepend(expenseItem);
            }

            // Save to LocalStorage
            localStorage.setItem('expenses', JSON.stringify(expenses));

            // Reset form
            expenseForm.reset();
            expenseDate.value = today;

            // Update UI
            renderExpenses();
            updateCharts();

            // Show confirmation
            showNotification(editingIndex >= 0 ? 'Expense updated!' : 'Expense added!');
        }

        // Render expenses list
        function renderExpenses() {
            // Sort expenses by date (newest first)
            expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

            // Update summary cards
            updateSummaryCards();

            // Clear current list
            expenseList.innerHTML = '';

            if (expenses.length === 0) {
                expenseList.innerHTML = `
                    <li class="expense-item" style="text-align: center; color: var(--gray);">
                        <div style="width: 100%; padding: 40px;">
                            <i class="fas fa-receipt" style="font-size: 3rem; margin-bottom: 15px; opacity: 0.5;"></i>
                            <h3>No expenses yet</h3>
                            <p>Add your first expense using the form above</p>
                        </div>
                    </li>
                `;
                return;
            }

            // Add each expense to the list
            expenses.forEach((expense, index) => {
                const expenseItem = document.createElement('li');
                expenseItem.className = 'expense-item';
                expenseItem.innerHTML = createExpenseHTML(expense, index);
                expenseList.appendChild(expenseItem);
            });

            // Add event listeners to action buttons
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.target.closest('.expense-item').dataset.index);
                    editExpense(index);
                });
            });

            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const index = parseInt(e.target.closest('.expense-item').dataset.index);
                    deleteExpense(index);
                });
            });
        }

        // Create HTML for an expense item
        function createExpenseHTML(expense, index) {
            const date = new Date(expense.date).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            return `
                <div class="expense-info">
                    <span class="expense-name">${expense.name}</span>
                    <span class="expense-category">${expense.category}</span>
                    <span class="expense-date">${date}</span>
                </div>
                <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
                <div class="expense-actions">
                    <button class="action-btn edit-btn" title="Edit expense">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Delete expense">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
        }

        // Update summary cards
        function updateSummaryCards() {
            const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
            const avgExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;
            const thisMonthExpenses = getThisMonthExpenses();
            const topCategory = getTopCategory();

            const summaryHTML = `
                <div class="summary-card">
                    <i class="fas fa-wallet"></i>
                    <div class="summary-value">$${totalExpenses.toFixed(2)}</div>
                    <div class="summary-label">Total Expenses</div>
                </div>
                <div class="summary-card">
                    <i class="fas fa-calendar-month"></i>
                    <div class="summary-value">$${thisMonthExpenses.toFixed(2)}</div>
                    <div class="summary-label">This Month</div>
                </div>
                <div class="summary-card">
                    <i class="fas fa-chart-line"></i>
                    <div class="summary-value">$${avgExpense.toFixed(2)}</div>
                    <div class="summary-label">Average per Expense</div>
                </div>
                <div class="summary-card">
                    <i class="fas fa-star"></i>
                    <div class="summary-value">${topCategory.name || 'None'}</div>
                    <div class="summary-label">Top Category</div>
                </div>
            `;

            document.getElementById('expenseSummary').innerHTML = summaryHTML;
        }

        // Get expenses for current month
        function getThisMonthExpenses() {
            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();

            return expenses.reduce((sum, expense) => {
                const expenseDate = new Date(expense.date);
                if (expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear) {
                    return sum + expense.amount;
                }
                return sum;
            }, 0);
        }

        // Get the top spending category
        function getTopCategory() {
            if (expenses.length === 0) return { name: 'None', amount: 0 };

            const categories = {};
            expenses.forEach(expense => {
                categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
            });

            let topCategory = { name: '', amount: 0 };
            for (const [category, amount] of Object.entries(categories)) {
                if (amount > topCategory.amount) {
                    topCategory = { name: category, amount };
                }
            }

            return topCategory;
        }

        // Edit an expense
        function editExpense(index) {
            const expense = expenses[index];
            expenseName.value = expense.name;
            expenseAmount.value = expense.amount;
            expenseCategory.value = expense.category;
            expenseDate.value = expense.date;

            editingIndex = index;
            document.querySelector('button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Update Expense';

            // Scroll to form
            document.getElementById('expense-form').scrollIntoView({ behavior: 'smooth' });
            expenseName.focus();
        }

        // Delete an expense
        function deleteExpense(index) {
            if (confirm('Are you sure you want to delete this expense?')) {
                expenses.splice(index, 1);
                localStorage.setItem('expenses', JSON.stringify(expenses));
                renderExpenses();
                updateCharts();
                showNotification('Expense deleted!');
            }
        }

        // Clear all expenses
        function clearAllExpenses() {
            if (expenses.length === 0) {
                showNotification('No expenses to clear!');
                return;
            }

            if (confirm('Are you sure you want to delete ALL expenses? This action cannot be undone.')) {
                expenses = [];
                localStorage.setItem('expenses', JSON.stringify(expenses));
                renderExpenses();
                updateCharts();
                showNotification('All expenses cleared!');
            }
        }

        // Update all charts
        function updateCharts() {
            updateCategoryChart();
            updateMonthlyChart();
            updateExpenseTrendChart();
            updateMonthlySummary();
        }

        // Update category chart (pie chart)
        function updateCategoryChart() {
            const ctx = document.getElementById('categoryChart').getContext('2d');

            // Group expenses by category
            const categories = {};
            expenses.forEach(expense => {
                categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
            });

            const categoryLabels = Object.keys(categories);
            const categoryData = Object.values(categories);

            // Colors for categories
            const backgroundColors = [
                '#4361ee', '#3a0ca3', '#f72585', '#4cc9f0',
                '#f8961e', '#7209b7', '#06d6a0', '#ef476f',
                '#118ab2', '#ffd166'
            ];

            if (categoryChart) {
                categoryChart.destroy();
            }

            categoryChart = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: categoryLabels,
                    datasets: [{
                        data: categoryData,
                        backgroundColor: backgroundColors,
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right',
                        },
                        title: {
                            display: true,
                            text: 'Expenses by Category',
                            font: {
                                size: 16
                            }
                        }
                    }
                }
            });
        }

        // Update monthly chart (bar chart)
        function updateMonthlyChart() {
            const ctx = document.getElementById('monthlyChart').getContext('2d');

            // Get last 6 months
            const months = [];
            const monthData = [];

            const now = new Date();
            for (let i = 5; i >= 0; i--) {
                const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const monthName = date.toLocaleDateString('en-US', { month: 'short' });
                months.push(monthName);

                // Calculate total for this month
                const monthTotal = expenses.reduce((sum, expense) => {
                    const expenseDate = new Date(expense.date);
                    if (expenseDate.getMonth() === date.getMonth() &&
                        expenseDate.getFullYear() === date.getFullYear()) {
                        return sum + expense.amount;
                    }
                    return sum;
                }, 0);

                monthData.push(monthTotal);
            }

            if (monthlyChart) {
                monthlyChart.destroy();
            }

            monthlyChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: months,
                    datasets: [{
                        label: 'Monthly Expenses ($)',
                        data: monthData,
                        backgroundColor: 'rgba(67, 97, 238, 0.7)',
                        borderColor: 'rgba(67, 97, 238, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                display: true
                            },
                            ticks: {
                                callback: function (value) {
                                    return '$' + value;
                                }
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'Last 6 Months',
                            font: {
                                size: 16
                            }
                        }
                    }
                }
            });
        }

        // Update expense trend chart (line chart)
        function updateExpenseTrendChart() {
            const ctx = document.getElementById('expenseTrendChart').getContext('2d');

            // Get expenses for the last 30 days
            const dayData = [];
            const dayLabels = [];

            const now = new Date();
            for (let i = 29; i >= 0; i--) {
                const date = new Date();
                date.setDate(now.getDate() - i);
                const dateString = date.toISOString().split('T')[0];
                const label = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                dayLabels.push(label);

                // Calculate total for this day
                const dayTotal = expenses.reduce((sum, expense) => {
                    if (expense.date === dateString) {
                        return sum + expense.amount;
                    }
                    return sum;
                }, 0);

                dayData.push(dayTotal);
            }

            if (expenseTrendChart) {
                expenseTrendChart.destroy();
            }

            expenseTrendChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: dayLabels,
                    datasets: [{
                        label: 'Daily Expenses ($)',
                        data: dayData,
                        borderColor: 'rgba(247, 37, 133, 1)',
                        backgroundColor: 'rgba(247, 37, 133, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                display: true
                            },
                            ticks: {
                                callback: function (value) {
                                    return '$' + value;
                                }
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'Last 30 Days Trend',
                            font: {
                                size: 16
                            }
                        }
                    }
                }
            });
        }

        // Update monthly summary
        function updateMonthlySummary() {
            const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            const thisMonthExpenses = getThisMonthExpenses();
            const lastMonthExpenses = getLastMonthExpenses();

            let changeText = '';
            let changeClass = '';

            if (lastMonthExpenses > 0) {
                const changePercent = ((thisMonthExpenses - lastMonthExpenses) / lastMonthExpenses * 100).toFixed(1);
                if (changePercent > 0) {
                    changeText = `+${changePercent}% from last month`;
                    changeClass = 'negative';
                } else if (changePercent < 0) {
                    changeText = `${changePercent}% from last month`;
                    changeClass = 'positive';
                } else {
                    changeText = 'No change from last month';
                }
            } else {
                changeText = 'No data for last month';
            }

            const monthlySummaryHTML = `
                <div style="text-align: center; padding: 20px;">
                    <h3 style="color: var(--secondary); margin-bottom: 15px;">${currentMonth}</h3>
                    <div style="font-size: 3rem; font-weight: 800; color: var(--primary); margin: 20px 0;">
                        $${thisMonthExpenses.toFixed(2)}
                    </div>
                    <div style="color: var(--gray); margin-bottom: 30px;">
                        ${changeText}
                    </div>
                    <div style="background: #f8f9fa; border-radius: var(--radius); padding: 20px; text-align: left;">
                        <h4 style="color: var(--secondary); margin-bottom: 15px;">Tips to Save</h4>
                        <ul style="padding-left: 20px;">
                            <li style="margin-bottom: 10px;">Review recurring subscriptions</li>
                            <li style="margin-bottom: 10px;">Set a monthly budget for dining out</li>
                            <li style="margin-bottom: 10px;">Use cash for discretionary spending</li>
                            <li>Track expenses daily</li>
                        </ul>
                    </div>
                </div>
            `;

            document.getElementById('monthlySummary').innerHTML = monthlySummaryHTML;
        }

        // Get expenses for last month
        function getLastMonthExpenses() {
            const now = new Date();
            const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
            const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

            return expenses.reduce((sum, expense) => {
                const expenseDate = new Date(expense.date);
                if (expenseDate.getMonth() === lastMonth && expenseDate.getFullYear() === year) {
                    return sum + expense.amount;
                }
                return sum;
            }, 0);
        }

        // Setup scroll animations
        function setupAnimations() {
            const sections = document.querySelectorAll('section');

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            }, { threshold: 0.1 });

            sections.forEach(section => {
                observer.observe(section);
            });
        }

        // Show notification
        function showNotification(message) {
            // Create notification element
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: var(--primary);
                color: white;
                padding: 15px 25px;
                border-radius: 8px;
                box-shadow: var(--shadow);
                z-index: 1000;
                transform: translateY(100px);
                opacity: 0;
                transition: transform 0.3s, opacity 0.3s;
                font-weight: 600;
            `;
            notification.textContent = message;

            document.body.appendChild(notification);

            // Animate in
            setTimeout(() => {
                notification.style.transform = 'translateY(0)';
                notification.style.opacity = '1';
            }, 10);

            // Remove after 3 seconds
            setTimeout(() => {
                notification.style.transform = 'translateY(100px)';
                notification.style.opacity = '0';
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }

        // Add some sample data if empty
        if (expenses.length === 0) {
            const sampleExpenses = [
                { id: 1, name: "Groceries", amount: 85.50, category: "Food & Dining", date: "2023-10-15" },
                { id: 2, name: "Gas", amount: 45.00, category: "Transportation", date: "2023-10-14" },
                { id: 3, name: "Netflix Subscription", amount: 15.99, category: "Entertainment", date: "2023-10-10" },
                { id: 4, name: "Electricity Bill", amount: 120.75, category: "Utilities", date: "2023-10-05" },
                { id: 5, name: "Coffee with friends", amount: 24.30, category: "Food & Dining", date: "2023-10-03" },
                { id: 6, name: "Book Purchase", amount: 32.99, category: "Education", date: "2023-09-28" },
            ];

            expenses = sampleExpenses;
            localStorage.setItem('expenses', JSON.stringify(expenses));
            renderExpenses();
            updateCharts();
        }