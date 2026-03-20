/**
 * Filters Module
 * Handles search, filter, and sort functionality
 */
const Filters = (() => {
  let currentFilters = {
    search: "",
    category: "all",
    type: "all",
    sort: "date-desc",
  };

  /**
   * Apply all active filters to a transactions array
   * @param {Array} transactions - Raw transactions array
   * @returns {Array} Filtered and sorted transactions
   */
  function applyFilters(transactions) {
    let filtered = [...transactions];

    // Search filter
    if (currentFilters.search) {
      const searchTerm = currentFilters.search.toLowerCase().trim();
      filtered = filtered.filter(
        (t) =>
          t.description.toLowerCase().includes(searchTerm) ||
          t.category.toLowerCase().includes(searchTerm) ||
          t.amount.toString().includes(searchTerm),
      );
    }

    // Category filter
    if (currentFilters.category !== "all") {
      filtered = filtered.filter((t) => t.category === currentFilters.category);
    }

    // Type filter
    if (currentFilters.type !== "all") {
      filtered = filtered.filter((t) => t.type === currentFilters.type);
    }

    // Sort
    filtered = sortTransactions(filtered, currentFilters.sort);

    return filtered;
  }

  /**
   * Sort transactions array by given criteria
   * @param {Array} transactions - Transactions array
   * @param {string} sortBy - Sort criteria
   * @returns {Array} Sorted transactions
   */
  function sortTransactions(transactions, sortBy) {
    const sorted = [...transactions];

    switch (sortBy) {
      case "date-desc":
        sorted.sort(
          (a, b) =>
            new Date(b.date) - new Date(a.date) ||
            new Date(b.createdAt) - new Date(a.createdAt),
        );
        break;
      case "date-asc":
        sorted.sort(
          (a, b) =>
            new Date(a.date) - new Date(b.date) ||
            new Date(a.createdAt) - new Date(b.createdAt),
        );
        break;
      case "amount-desc":
        sorted.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
        break;
      case "amount-asc":
        sorted.sort((a, b) => parseFloat(a.amount) - parseFloat(b.amount));
        break;
      default:
        sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    return sorted;
  }

  /**
   * Update a specific filter value
   * @param {string} filterName - Name of the filter
   * @param {string} value - New filter value
   */
  function setFilter(filterName, value) {
    currentFilters[filterName] = value;
  }

  /**
   * Get current filter state
   * @returns {Object} Current filters
   */
  function getFilters() {
    return { ...currentFilters };
  }

  /**
   * Reset all filters to default
   */
  function resetFilters() {
    currentFilters = {
      search: "",
      category: "all",
      type: "all",
      sort: "date-desc",
    };
  }

  return {
    applyFilters,
    setFilter,
    getFilters,
    resetFilters,
  };
})();
