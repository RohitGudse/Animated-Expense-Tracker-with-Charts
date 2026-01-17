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