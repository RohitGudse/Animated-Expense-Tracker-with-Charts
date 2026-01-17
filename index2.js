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
