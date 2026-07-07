import { monthKey, categories } from './utils.js';

let cashflowChart;
let categoryChart;
let projectionChart;

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        usePointStyle: true,
        boxWidth: 10,
        padding: 18
      }
    }
  },
  interaction: {
    mode: 'index',
    intersect: false
  }
};

function toggleChartState(canvasId, emptyId, hasData) {
  const canvas = document.querySelector(canvasId);
  const empty = document.querySelector(emptyId);
  if (!canvas || !empty) return;

  canvas.hidden = !hasData;
  empty.hidden = hasData;
}

export function renderCharts(transactions, selectedMonth, projectionMonths) {
  const monthTx = transactions.filter(transaction => monthKey(transaction.date) === selectedMonth);
  const lastSix = Array.from({ length: 6 }, (_, index) =>
    dayjs(`${selectedMonth}-01`).subtract(5 - index, 'month')
  );

  const labels = lastSix.map(date => date.format('MMM/YY'));
  const incomes = lastSix.map(date =>
    transactions
      .filter(transaction => monthKey(transaction.date) === date.format('YYYY-MM') && transaction.type === 'income')
      .reduce((sum, transaction) => sum + transaction.value, 0)
  );
  const expenses = lastSix.map(date =>
    transactions
      .filter(transaction => monthKey(transaction.date) === date.format('YYYY-MM') && transaction.type !== 'income')
      .reduce((sum, transaction) => sum + transaction.value, 0)
  );

  const hasCashflowData = [...incomes, ...expenses].some(value => value > 0);
  toggleChartState('#cashflow-chart', '#cashflow-empty', hasCashflowData);
  cashflowChart?.destroy();
  cashflowChart = null;

  if (hasCashflowData) {
    cashflowChart = new Chart(document.querySelector('#cashflow-chart'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Receitas', data: incomes, borderRadius: 8 },
          { label: 'Saídas', data: expenses, borderRadius: 8 }
        ]
      },
      options: {
        ...baseOptions,
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  const expenseTransactions = monthTx.filter(transaction => transaction.type !== 'income');
  const grouped = Object.keys(categories).map(category =>
    expenseTransactions
      .filter(transaction => transaction.category === category)
      .reduce((sum, transaction) => sum + transaction.value, 0)
  );
  const hasCategoryData = grouped.some(value => value > 0);
  toggleChartState('#category-chart', '#category-empty', hasCategoryData);
  categoryChart?.destroy();
  categoryChart = null;

  if (hasCategoryData) {
    categoryChart = new Chart(document.querySelector('#category-chart'), {
      type: 'doughnut',
      data: {
        labels: Object.values(categories),
        datasets: [{ data: grouped, borderWidth: 0 }]
      },
      options: {
        ...baseOptions,
        cutout: '68%'
      }
    });
  }

  const hasProjectionData = monthTx.length > 0 || hasCashflowData;
  toggleChartState('#projection-chart', '#projection-empty', hasProjectionData);
  projectionChart?.destroy();
  projectionChart = null;

  if (hasProjectionData) {
    const incomeMonths = incomes.filter(value => value > 0);
    const expenseMonths = expenses.filter(value => value > 0);
    const incomeAverage = incomes.reduce((sum, value) => sum + value, 0) / Math.max(incomeMonths.length, 1);
    const expenseAverage = expenses.reduce((sum, value) => sum + value, 0) / Math.max(expenseMonths.length, 1);
    const currentBalance = monthTx.reduce(
      (sum, transaction) => sum + (transaction.type === 'income' ? transaction.value : -transaction.value),
      0
    );
    const projectionLabels = Array.from({ length: projectionMonths }, (_, index) =>
      dayjs(`${selectedMonth}-01`).add(index + 1, 'month').format('MMM/YY')
    );
    const projection = projectionLabels.map(
      (_, index) => currentBalance + (incomeAverage - expenseAverage) * (index + 1)
    );

    projectionChart = new Chart(document.querySelector('#projection-chart'), {
      type: 'line',
      data: {
        labels: projectionLabels,
        datasets: [{
          label: 'Saldo projetado',
          data: projection,
          tension: 0.35,
          fill: true
        }]
      },
      options: {
        ...baseOptions,
        scales: { y: { beginAtZero: false } }
      }
    });
  }
}
