/**
 * Main Application Module
 * Initializes and coordinates all application features
 */
const App = (() => {
  // State
  let deleteTargetId = null;
  let selectedMonth = new Date();

  // DOM Elements
  const elements = {
    // Form
    form: document.getElementById("transaction-form"),
    description: document.getElementById("description"),
    amount: document.getElementById("amount"),
    category: document.getElementById("category"),
    date: document.getElementById("date"),

    // Balance
    totalBalance: document.getElementById("total-balance"),
    totalIncome: document.getElementById("total-income"),
    totalExpenses: document.getElementById("total-expenses"),

    // Transactions
    transactionsList: document.getElementById("transactions-list"),
    emptyState: document.getElementById("empty-state"),

    // Filters
    searchInput: document.getElementById("search-input"),
    filterCategory: document.getElementById("filter-category"),
    filterType: document.getElementById("filter-type"),
    sortBy: document.getElementById("sort-by"),

    // Charts
    chartTabs: document.querySelectorAll(".chart-tab"),
    chartWrappers: document.querySelectorAll(".chart-wrapper"),

    // Monthly Summary
    currentMonthDisplay: document.getElementById("current-month-display"),
    prevMonth: document.getElementById("prev-month"),
    nextMonth: document.getElementById("next-month"),
    monthlyIncome: document.getElementById("monthly-income"),
    monthlyExpenses: document.getElementById("monthly-expenses"),
    monthlyNet: document.getElementById("monthly-net"),

    // Budget
    budgetInput: document.getElementById("budget-input"),
    setBudgetBtn: document.getElementById("set-budget-btn"),
    budgetProgressContainer: document.getElementById(
      "budget-progress-container",
    ),
    budgetProgressFill: document.getElementById("budget-progress-fill"),
    budgetSpent: document.getElementById("budget-spent"),
    budgetRemaining: document.getElementById("budget-remaining"),
    budgetAlertSection: document.getElementById("budget-alert-section"),
    budgetAlertText: document.getElementById("budget-alert-text"),
    closeBudgetAlert: document.getElementById("close-budget-alert"),

    // Theme
    themeToggle: document.getElementById("theme-toggle"),

    // Export
    exportBtn: document.getElementById("export-btn"),

    // Modal
    deleteModal: document.getElementById("delete-modal"),
    confirmDelete: document.getElementById("confirm-delete"),
    cancelDelete: document.getElementById("cancel-delete"),

    // Notifications
    notificationContainer: document.getElementById("notification-container"),
  };

  /**
   * Initialize the application
   */
  function init() {
    // Set default date to today
    elements.date.value = new Date().toISOString().split("T")[0];
    elements.date.max = new Date().toISOString().split("T")[0];

    // Load theme
    loadTheme();

    // Load budget
    loadBudget();

    // Render everything
    updateUI();

    // Bind events
    bindEvents();
  }

  /**
   * Bind all event listeners
   */
  function bindEvents() {
    // Form submission
    elements.form.addEventListener("submit", handleAddTransaction);

    // Type toggle - update category options
    document.querySelectorAll('input[name="type"]').forEach((radio) => {
      radio.addEventListener("change", handleTypeChange);
    });

    // Filter events
    elements.searchInput.addEventListener(
      "input",
      debounce(handleFilterChange, 300),
    );
    elements.filterCategory.addEventListener("change", handleFilterChange);
    elements.filterType.addEventListener("change", handleFilterChange);
    elements.sortBy.addEventListener("change", handleFilterChange);

    // Chart tabs
    elements.chartTabs.forEach((tab) => {
      tab.addEventListener("click", handleChartTabClick);
    });

    // Monthly navigation
    elements.prevMonth.addEventListener("click", () => navigateMonth(-1));
    elements.nextMonth.addEventListener("click", () => navigateMonth(1));

    // Budget
    elements.setBudgetBtn.addEventListener("click", handleSetBudget);
    elements.budgetInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") handleSetBudget();
    });
    elements.closeBudgetAlert.addEventListener("click", () => {
      elements.budgetAlertSection.style.display = "none";
    });

    // Theme toggle
    elements.themeToggle.addEventListener("click", toggleTheme);

    // Export
    elements.exportBtn.addEventListener("click", handleExport);

    // Modal
    elements.confirmDelete.addEventListener("click", confirmDeleteTransaction);
    elements.cancelDelete.addEventListener("click", closeDeleteModal);
    elements.deleteModal.addEventListener("click", (e) => {
      if (e.target === elements.deleteModal) closeDeleteModal();
    });

    // Escape key to close modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDeleteModal();
    });
  }

  /**
   * Handle form submission to add new transaction
   */
  function handleAddTransaction(e) {
    e.preventDefault();

    const description = elements.description.value.trim();
    const amount = parseFloat(elements.amount.value);
    const type = document.querySelector('input[name="type"]:checked').value;
    const category = elements.category.value;
    const date = elements.date.value;

    // Validation
    if (!description) {
      showNotification("Please enter a description", "error");
      elements.description.focus();
      return;
    }

    if (!amount || amount <= 0) {
      showNotification("Please enter a valid amount", "error");
      elements.amount.focus();
      return;
    }

    if (!category) {
      showNotification("Please select a category", "error");
      elements.category.focus();
      return;
    }

    if (!date) {
      showNotification("Please select a date", "error");
      elements.date.focus();
      return;
    }

    const transaction = {
      description,
      amount: amount.toFixed(2),
      type,
      category,
      date,
    };

    Storage.addTransaction(transaction);

    // Reset form
    elements.form.reset();
    elements.date.value = new Date().toISOString().split("T")[0];
    document.querySelector('input[name="type"][value="expense"]').checked =
      true;

    // Update UI
    updateUI();

    showNotification(
      `${type === "income" ? "Income" : "Expense"} of ₹${amount.toFixed(2)} added!`,
      "success",
    );

    // Check budget
    if (type === "expense") {
      checkBudgetAlert();
    }
  }

  /**
   * Handle type radio button change
   */
  function handleTypeChange(e) {
    const type = e.target.value;
    const categorySelect = elements.category;
    const options = categorySelect.querySelectorAll("option");

    // Reset selection
    categorySelect.value = "";

    // We could highlight relevant optgroups, but keeping it simple
    // Just clear the current selection
  }

  /**
   * Handle filter changes
   */
  function handleFilterChange() {
    Filters.setFilter("search", elements.searchInput.value);
    Filters.setFilter("category", elements.filterCategory.value);
    Filters.setFilter("type", elements.filterType.value);
    Filters.setFilter("sort", elements.sortBy.value);

    renderTransactions();
  }

  /**
   * Handle chart tab switching
   */
  function handleChartTabClick(e) {
    const tab = e.currentTarget;
    const chartType = tab.dataset.chart;

    elements.chartTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");

    elements.chartWrappers.forEach((w) => w.classList.remove("active"));
    document
      .getElementById(`${chartType}-chart-wrapper`)
      .classList.add("active");
  }

  /**
   * Navigate months in monthly summary
   */
  function navigateMonth(direction) {
    selectedMonth.setMonth(selectedMonth.getMonth() + direction);
    updateMonthlySummary();
  }

  /**
   * Handle setting budget
   */
  function handleSetBudget() {
    const value = parseFloat(elements.budgetInput.value);

    if (!value || value <= 0) {
      showNotification("Please enter a valid budget amount", "error");
      return;
    }

    Storage.saveBudget(value);
    loadBudget();
    updateBudgetProgress();
    showNotification(`Monthly budget set to ₹${value.toFixed(2)}`, "success");
  }

  /**
   * Load budget from storage and update UI
   */
  function loadBudget() {
    const budget = Storage.getBudget();
    if (budget !== null) {
      elements.budgetInput.value = budget;
      elements.budgetProgressContainer.style.display = "block";
      updateBudgetProgress();
    }
  }

  /**
   * Update budget progress bar and info
   */
  function updateBudgetProgress() {
    const budget = Storage.getBudget();
    if (budget === null) return;

    const spent = Storage.getCurrentMonthExpenses();
    const remaining = Math.max(budget - spent, 0);
    const percentage = Math.min((spent / budget) * 100, 100);

    elements.budgetProgressFill.style.width = `${percentage}%`;
    elements.budgetSpent.textContent = `${spent.toFixed(2)} spent`;
    elements.budgetRemaining.textContent = `${remaining.toFixed(2)} remaining`;

    // Update color based on percentage
    elements.budgetProgressFill.classList.remove("warning", "danger");
    if (percentage >= 100) {
      elements.budgetProgressFill.classList.add("danger");
    } else if (percentage >= 75) {
      elements.budgetProgressFill.classList.add("warning");
    }

    elements.budgetProgressContainer.style.display = "block";
  }

  /**
   * Check and show budget alert if needed
   */
  function checkBudgetAlert() {
    const budget = Storage.getBudget();
    if (budget === null) return;

    const spent = Storage.getCurrentMonthExpenses();
    const percentage = (spent / budget) * 100;

    if (percentage >= 100) {
      elements.budgetAlertText.textContent = `Budget exceeded! You've spent ₹${spent.toFixed(2)} of your ₹${budget.toFixed(2)} budget.`;
      elements.budgetAlertSection.style.display = "block";
    } else if (percentage >= 90) {
      elements.budgetAlertText.textContent = `Warning! You've used ${percentage.toFixed(0)}% of your monthly budget (₹${spent.toFixed(2)} / ₹${budget.toFixed(2)}).`;
      elements.budgetAlertSection.style.display = "block";
    } else {
      elements.budgetAlertSection.style.display = "none";
    }
  }

  /**
   * Handle export button click
   */
  function handleExport() {
    const transactions = Storage.getTransactions();
    if (transactions.length === 0) {
      showNotification("No transactions to export", "warning");
      return;
    }

    const success = ExportModule.downloadCSV(transactions);
    if (success) {
      showNotification("Transactions exported successfully!", "success");
    }
  }

  /**
   * Toggle dark/light theme
   */
  function toggleTheme() {
    const html = document.documentElement;
    const currentTheme = html.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    html.setAttribute("data-theme", newTheme);
    Storage.saveTheme(newTheme);

    const icon = elements.themeToggle.querySelector("i");
    icon.className = newTheme === "dark" ? "fas fa-sun" : "fas fa-moon";

    // Re-render charts with new theme colors
    Charts.updateAll(Storage.getTransactions());
  }

  /**
   * Load saved theme
   */
  function loadTheme() {
    const theme = Storage.getTheme();
    document.documentElement.setAttribute("data-theme", theme);

    const icon = elements.themeToggle.querySelector("i");
    icon.className = theme === "dark" ? "fas fa-sun" : "fas fa-moon";
  }

  /**
   * Update all UI elements
   */
  function updateUI() {
    updateBalance();
    renderTransactions();
    Charts.updateAll(Storage.getTransactions());
    updateMonthlySummary();
    updateBudgetProgress();
    checkBudgetAlert();
  }

  /**
   * Update balance display
   */
  function updateBalance() {
    const summary = Storage.calculateSummary();

    elements.totalBalance.textContent = formatCurrency(summary.balance);
    elements.totalIncome.textContent = formatCurrency(summary.income);
    elements.totalExpenses.textContent = formatCurrency(summary.expenses);

    // Update balance color
    elements.totalBalance.style.color =
      summary.balance >= 0 ? "var(--success)" : "var(--danger)";
  }

  /**
   * Render filtered transactions list
   */
  function renderTransactions() {
    const transactions = Storage.getTransactions();
    const filtered = Filters.applyFilters(transactions);

    elements.transactionsList.innerHTML = "";

    if (filtered.length === 0) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "empty-state";
      emptyDiv.innerHTML =
        transactions.length === 0
          ? `<i class="fas fa-receipt"></i>
                   <p>No transactions yet</p>
                   <span>Start by adding your first transaction!</span>`
          : `<i class="fas fa-search"></i>
                   <p>No matching transactions</p>
                   <span>Try adjusting your search or filters</span>`;
      elements.transactionsList.appendChild(emptyDiv);
      return;
    }

    filtered.forEach((transaction, index) => {
      const item = createTransactionElement(transaction);
      item.style.animationDelay = `${index * 0.05}s`;
      elements.transactionsList.appendChild(item);
    });
  }

  /**
   * Create a transaction list item DOM element
   * @param {Object} transaction - Transaction object
   * @returns {HTMLElement} Transaction element
   */
  function createTransactionElement(transaction) {
    const div = document.createElement("div");
    div.className = `transaction-item ${transaction.type}`;
    div.setAttribute("data-id", transaction.id);

    const emoji = Charts.categoryEmojis[transaction.category] || "📦";
    const sign = transaction.type === "income" ? "+" : "-";
    const formattedDate = formatDate(transaction.date);

    div.innerHTML = `
            <div class="transaction-icon">
                <span>${emoji}</span>
            </div>
            <div class="transaction-details">
                <div class="transaction-description">${escapeHTML(transaction.description)}</div>
                <div class="transaction-meta">
                    <span class="transaction-category">${transaction.category}</span>
                    <span>•</span>
                    <span>${formattedDate}</span>
                </div>
            </div>
            <div class="transaction-amount">
                ${sign}₹${parseFloat(transaction.amount).toFixed(2)}

            </div>
            <button class="transaction-delete" title="Delete transaction" data-id="${transaction.id}">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;

    // Add delete event
    const deleteBtn = div.querySelector(".transaction-delete");
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openDeleteModal(transaction.id);
    });

    return div;
  }

  /**
   * Open delete confirmation modal
   */
  function openDeleteModal(id) {
    deleteTargetId = id;
    elements.deleteModal.classList.add("active");
  }

  /**
   * Close delete confirmation modal
   */
  function closeDeleteModal() {
    elements.deleteModal.classList.remove("active");
    deleteTargetId = null;
  }

  /**
   * Confirm and execute transaction deletion
   */
  function confirmDeleteTransaction() {
    if (!deleteTargetId) return;

    // Add delete animation
    const item = document.querySelector(`[data-id="${deleteTargetId}"]`);
    if (item) {
      item.classList.add("deleting");
    }

    setTimeout(() => {
      Storage.deleteTransaction(deleteTargetId);
      closeDeleteModal();
      updateUI();
      showNotification("Transaction deleted", "success");
    }, 300);
  }

  /**
   * Update monthly summary display
   */
  function updateMonthlySummary() {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();

    // Update display
    const monthName = selectedMonth.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
    elements.currentMonthDisplay.textContent = monthName;

    // Get monthly transactions
    const monthTransactions = Storage.getTransactionsByMonth(year, month);
    const summary = Storage.calculateSummary(monthTransactions);

    elements.monthlyIncome.textContent = formatCurrency(summary.income);
    elements.monthlyExpenses.textContent = formatCurrency(summary.expenses);
    elements.monthlyNet.textContent = formatCurrency(summary.balance);

    // Color the net value
    const netElement = elements.monthlyNet;
    if (summary.balance > 0) {
      netElement.classList.add("income-color");
      netElement.classList.remove("expense-color");
    } else if (summary.balance < 0) {
      netElement.classList.add("expense-color");
      netElement.classList.remove("income-color");
    } else {
      netElement.classList.remove("income-color", "expense-color");
    }
  }

  /**
   * Show a notification toast
   * @param {string} message - Notification message
   * @param {string} type - Notification type (success, error, warning)
   */
  function showNotification(message, type = "success") {
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;

    const iconMap = {
      success: "fa-check-circle",
      error: "fa-exclamation-circle",
      warning: "fa-exclamation-triangle",
    };

    notification.innerHTML = `
            <i class="fas ${iconMap[type]}"></i>
            <span>${message}</span>
        `;

    elements.notificationContainer.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
      notification.classList.add("fade-out");
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 400);
    }, 3000);
  }

  /**
   * Format a number as currency
   * @param {number} amount - Amount to format
   * @returns {string} Formatted currency string
   */
  function formatCurrency(amount) {
    const absAmount = Math.abs(amount);
    const formatted = absAmount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return amount < 0 ? `-₹${formatted}` : `₹${formatted}`;
  }

  /**
   * Format a date string for display
   * @param {string} dateStr - ISO date string
   * @returns {string} Formatted date
   */
  function formatDate(dateStr) {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  /**
   * Escape HTML to prevent XSS
   * @param {string} str - String to escape
   * @returns {string} Escaped string
   */
  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  /**
   * Debounce function for search input
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in ms
   * @returns {Function} Debounced function
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Initialize when DOM is ready
  document.addEventListener("DOMContentLoaded", init);

  return {
    showNotification,
    updateUI,
  };
})();
