/**
 * Export Module
 * Handles exporting transaction data to CSV format
 */
const ExportModule = (() => {
  /**
   * Convert transactions array to CSV string
   * @param {Array} transactions - Array of transaction objects
   * @returns {string} CSV formatted string
   */
  function transactionsToCSV(transactions) {
    if (transactions.length === 0) {
      return "";
    }

    const headers = ["Date", "Description", "Category", "Type", "Amount"];
    const rows = transactions.map((t) => {
      const amount =
        t.type === "income"
          ? `+${parseFloat(t.amount).toFixed(2)}`
          : `-${parseFloat(t.amount).toFixed(2)}`;
      return [
        t.date,
        `"${t.description.replace(/"/g, '""')}"`,
        t.category,
        t.type.charAt(0).toUpperCase() + t.type.slice(1),
        amount,
      ].join(",");
    });

    // Add summary
    const summary = Storage.calculateSummary(transactions);
    rows.push("");
    rows.push("Summary");
    rows.push(`Total Income,,,,₹+${summary.income.toFixed(2)}`);
    rows.push(`Total Expenses,,,,₹-${summary.expenses.toFixed(2)}`);
    rows.push(`Balance,,,,₹${summary.balance.toFixed(2)}`);

    return [headers.join(","), ...rows].join("\n");
  }

  /**
   * Download data as a CSV file
   * @param {Array} transactions - Array of transaction objects
   */
  function downloadCSV(transactions) {
    const csv = transactionsToCSV(transactions);

    if (!csv) {
      return false;
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];

    link.href = url;
    link.download = `expense-tracker-${dateStr}.csv`;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    return true;
  }

  return {
    transactionsToCSV,
    downloadCSV,
  };
})();
