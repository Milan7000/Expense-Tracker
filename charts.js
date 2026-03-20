/**
 * Charts Module
 * Handles all chart rendering using Chart.js
 */
const Charts = (() => {
  let doughnutChart = null;
  let barChart = null;
  let lineChart = null;

  const categoryColors = {
    Salary: "#10b981",
    Freelance: "#059669",
    Investment: "#34d399",
    "Other Income": "#6ee7b7",
    Food: "#ef4444",
    Travel: "#f59e0b",
    Shopping: "#8b5cf6",
    Bills: "#3b82f6",
    Entertainment: "#ec4899",
    Health: "#14b8a6",
    Education: "#6366f1",
    Transport: "#f97316",
    Other: "#64748b",
  };

  const categoryEmojis = {
    Salary: "💰",
    Freelance: "💻",
    Investment: "📈",
    "Other Income": "💵",
    Food: "🍔",
    Travel: "✈️",
    Shopping: "🛍️",
    Bills: "📄",
    Entertainment: "🎬",
    Health: "🏥",
    Education: "📚",
    Transport: "🚗",
    Other: "📦",
  };

  /**
   * Get chart.js default options based on current theme
   */
  function getThemeOptions() {
    const isDark =
      document.documentElement.getAttribute("data-theme") === "dark";
    return {
      color: isDark ? "#94a3b8" : "#64748b",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      gridColor: isDark
        ? "rgba(148, 163, 184, 0.1)"
        : "rgba(100, 116, 139, 0.1)",
    };
  }

  /**
   * Render the doughnut/pie chart for expense categories
   */
  function renderDoughnutChart(transactions) {
    const ctx = document.getElementById("doughnut-chart");
    const emptyMsg = document.getElementById("doughnut-empty");
    const expenses = transactions.filter((t) => t.type === "expense");

    if (doughnutChart) {
      doughnutChart.destroy();
    }

    if (expenses.length === 0) {
      ctx.style.display = "none";
      emptyMsg.style.display = "block";
      return;
    }

    ctx.style.display = "block";
    emptyMsg.style.display = "none";

    const categoryData = {};
    expenses.forEach((t) => {
      categoryData[t.category] =
        (categoryData[t.category] || 0) + parseFloat(t.amount);
    });

    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    const colors = labels.map((label) => categoryColors[label] || "#64748b");
    const theme = getThemeOptions();

    doughnutChart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: labels.map((l) => `${categoryEmojis[l] || ""} ${l}`),
        datasets: [
          {
            data: data,
            backgroundColor: colors,
            borderWidth: 2,
            borderColor:
              document.documentElement.getAttribute("data-theme") === "dark"
                ? "#1e293b"
                : "#ffffff",
            hoverOffset: 8,
            spacing: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        cutout: "65%",
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: theme.color,
              padding: 15,
              usePointStyle: true,
              pointStyleWidth: 12,
              font: {
                size: 11,
                family: "Inter",
                weight: 500,
              },
            },
          },
          tooltip: {
            backgroundColor: "rgba(30, 41, 59, 0.95)",
            titleFont: { family: "Inter", weight: 600 },
            bodyFont: { family: "Inter" },
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: function (context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = ((context.parsed / total) * 100).toFixed(1);
                return ` ₹${context.parsed.toFixed(2)} (${percentage}%)`;
              },
            },
          },
        },
      },
    });
  }

  /**
   * Render the bar chart for income vs expenses by month
   */
  function renderBarChart(transactions) {
    const ctx = document.getElementById("bar-chart");
    const emptyMsg = document.getElementById("bar-empty");

    if (barChart) {
      barChart.destroy();
    }

    if (transactions.length === 0) {
      ctx.style.display = "none";
      emptyMsg.style.display = "block";
      return;
    }

    ctx.style.display = "block";
    emptyMsg.style.display = "none";

    // Group by month
    const monthlyData = {};
    transactions.forEach((t) => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyData[key]) {
        monthlyData[key] = { income: 0, expenses: 0 };
      }
      if (t.type === "income") {
        monthlyData[key].income += parseFloat(t.amount);
      } else {
        monthlyData[key].expenses += parseFloat(t.amount);
      }
    });

    const sortedKeys = Object.keys(monthlyData).sort();
    const last6Months = sortedKeys.slice(-6);
    const theme = getThemeOptions();

    const labels = last6Months.map((key) => {
      const [year, month] = key.split("-");
      return new Date(year, month - 1).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
    });

    barChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Income",
            data: last6Months.map((k) => monthlyData[k].income),
            backgroundColor: "rgba(16, 185, 129, 0.8)",
            borderColor: "#10b981",
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: "Expenses",
            data: last6Months.map((k) => monthlyData[k].expenses),
            backgroundColor: "rgba(239, 68, 68, 0.8)",
            borderColor: "#ef4444",
            borderWidth: 1,
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: theme.color,
              usePointStyle: true,
              pointStyleWidth: 12,
              font: {
                size: 11,
                family: "Inter",
                weight: 500,
              },
            },
          },
          tooltip: {
            backgroundColor: "rgba(30, 41, 59, 0.95)",
            titleFont: { family: "Inter", weight: 600 },
            bodyFont: { family: "Inter" },
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: function (context) {
                return ` ${context.dataset.label}: ₹${context.parsed.y.toFixed(2)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: theme.gridColor },
            ticks: { color: theme.color, font: { family: "Inter", size: 11 } },
          },
          y: {
            grid: { color: theme.gridColor },
            ticks: {
              color: theme.color,
              font: { family: "Inter", size: 11 },
              callback: (value) => "₹" + value,
            },
            beginAtZero: true,
          },
        },
      },
    });
  }

  /**
   * Render the line chart showing spending over time
   */
  function renderLineChart(transactions) {
    const ctx = document.getElementById("line-chart");
    const emptyMsg = document.getElementById("line-empty");

    if (lineChart) {
      lineChart.destroy();
    }

    if (transactions.length === 0) {
      ctx.style.display = "none";
      emptyMsg.style.display = "block";
      return;
    }

    ctx.style.display = "block";
    emptyMsg.style.display = "none";

    // Group by date and accumulate
    const dailyExpenses = {};
    const dailyIncome = {};

    transactions.forEach((t) => {
      if (t.type === "expense") {
        dailyExpenses[t.date] =
          (dailyExpenses[t.date] || 0) + parseFloat(t.amount);
      } else {
        dailyIncome[t.date] = (dailyIncome[t.date] || 0) + parseFloat(t.amount);
      }
    });

    const allDates = [
      ...new Set([...Object.keys(dailyExpenses), ...Object.keys(dailyIncome)]),
    ].sort();
    const last30 = allDates.slice(-30);

    const theme = getThemeOptions();
    const labels = last30.map((d) => {
      const date = new Date(d + "T00:00:00");
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    });

    lineChart = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Income",
            data: last30.map((d) => dailyIncome[d] || 0),
            borderColor: "#10b981",
            backgroundColor: "rgba(16, 185, 129, 0.1)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: "#10b981",
          },
          {
            label: "Expenses",
            data: last30.map((d) => dailyExpenses[d] || 0),
            borderColor: "#ef4444",
            backgroundColor: "rgba(239, 68, 68, 0.1)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 6,
            pointBackgroundColor: "#ef4444",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        interaction: {
          intersect: false,
          mode: "index",
        },
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: theme.color,
              usePointStyle: true,
              pointStyleWidth: 12,
              font: { size: 11, family: "Inter", weight: 500 },
            },
          },
          tooltip: {
            backgroundColor: "rgba(30, 41, 59, 0.95)",
            titleFont: { family: "Inter", weight: 600 },
            bodyFont: { family: "Inter" },
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: function (context) {
                return ` ${context.dataset.label}: ₹${context.parsed.y.toFixed(2)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: theme.gridColor },
            ticks: {
              color: theme.color,
              font: { family: "Inter", size: 10 },
              maxTicksLimit: 8,
            },
          },
          y: {
            grid: { color: theme.gridColor },
            ticks: {
              color: theme.color,
              font: { family: "Inter", size: 11 },
              callback: (value) => "₹" + value,
            },
            beginAtZero: true,
          },
        },
      },
    });
  }

  /**
   * Update all charts
   */
  function updateAll(transactions) {
    renderDoughnutChart(transactions);
    renderBarChart(transactions);
    renderLineChart(transactions);
  }

  /**
   * Destroy all chart instances
   */
  function destroyAll() {
    if (doughnutChart) doughnutChart.destroy();
    if (barChart) barChart.destroy();
    if (lineChart) lineChart.destroy();
  }

  return {
    renderDoughnutChart,
    renderBarChart,
    renderLineChart,
    updateAll,
    destroyAll,
    categoryColors,
    categoryEmojis,
  };
})();
