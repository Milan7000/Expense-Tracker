/**
 * Storage Module
 * Handles all localStorage operations for the Expense Tracker
 */
const Storage = (() => {
  const KEYS = {
    TRANSACTIONS: "expenseTracker_transactions",
    BUDGET: "expenseTracker_budget",
    THEME: "expenseTracker_theme",
    SELECTED_MONTH: "expenseTracker_selectedMonth",
  };

  /**
   * Get all transactions from localStorage
   * @returns {Array} Array of transaction objects
   */
  function getTransactions() {
    try {
      const data = localStorage.getItem(KEYS.TRANSACTIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error reading transactions:", error);
      return [];
    }
  }

  /**
   * Save transactions array to localStorage
   * @param {Array} transactions - Array of transaction objects
   */
  function saveTransactions(transactions) {
    try {
      localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
    } catch (error) {
      console.error("Error saving transactions:", error);
    }
  }

  /**
   * Add a new transaction
   * @param {Object} transaction - Transaction object
   * @returns {Object} The added transaction with generated ID
   */
  function addTransaction(transaction) {
    const transactions = getTransactions();
    const newTransaction = {
      ...transaction,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    transactions.push(newTransaction);
    saveTransactions(transactions);
    return newTransaction;
  }

  /**
   * Delete a transaction by ID
   * @param {string} id - Transaction ID
   * @returns {boolean} Whether the deletion was successful
   */
  function deleteTransaction(id) {
    const transactions = getTransactions();
    const filtered = transactions.filter((t) => t.id !== id);
    if (filtered.length !== transactions.length) {
      saveTransactions(filtered);
      return true;
    }
    return false;
  }

  /**
   * Get budget limit from localStorage
   * @returns {number|null} Budget limit or null
   */
  function getBudget() {
    try {
      const budget = localStorage.getItem(KEYS.BUDGET);
      return budget ? parseFloat(budget) : null;
    } catch (error) {
      console.error("Error reading budget:", error);
      return null;
    }
  }

  /**
   * Save budget limit to localStorage
   * @param {number} amount - Budget limit amount
   */
  function saveBudget(amount) {
    try {
      localStorage.setItem(KEYS.BUDGET, amount.toString());
    } catch (error) {
      console.error("Error saving budget:", error);
    }
  }

  /**
   * Get saved theme preference
   * @returns {string} Theme name ('light' or 'dark')
   */
  function getTheme() {
    return localStorage.getItem(KEYS.THEME) || "light";
  }

  /**
   * Save theme preference
   * @param {string} theme - Theme name
   */
  function saveTheme(theme) {
    localStorage.setItem(KEYS.THEME, theme);
  }

  /**
   * Generate a unique ID
   * @returns {string} Unique ID string
   */
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Calculate financial summary
   * @param {Array} transactions - Optional filtered transactions array
   * @returns {Object} Summary with income, expenses, and balance
   */
  function calculateSummary(transactions = null) {
    const data = transactions || getTransactions();
    const income = data
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const expenses = data
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return {
      income,
      expenses,
      balance: income - expenses,
    };
  }

  /**
   * Get transactions for a specific month
   * @param {number} year - Year
   * @param {number} month - Month (0-11)
   * @returns {Array} Filtered transactions
   */
  function getTransactionsByMonth(year, month) {
    const transactions = getTransactions();
    return transactions.filter((t) => {
      const date = new Date(t.date);
      return date.getFullYear() === year && date.getMonth() === month;
    });
  }

  /**
   * Get expense transactions grouped by category
   * @param {Array} transactions - Optional transactions array
   * @returns {Object} Category totals
   */
  function getExpensesByCategory(transactions = null) {
    const data = (transactions || getTransactions()).filter(
      (t) => t.type === "expense",
    );
    const categories = {};

    data.forEach((t) => {
      if (categories[t.category]) {
        categories[t.category] += parseFloat(t.amount);
      } else {
        categories[t.category] = parseFloat(t.amount);
      }
    });

    return categories;
  }

  /**
   * Get current month's total expenses
   * @returns {number} Total expenses for current month
   */
  function getCurrentMonthExpenses() {
    const now = new Date();
    const monthTransactions = getTransactionsByMonth(
      now.getFullYear(),
      now.getMonth(),
    );
    return monthTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  }

  return {
    getTransactions,
    saveTransactions,
    addTransaction,
    deleteTransaction,
    getBudget,
    saveBudget,
    getTheme,
    saveTheme,
    calculateSummary,
    getTransactionsByMonth,
    getExpensesByCategory,
    getCurrentMonthExpenses,
  };
})();
