export const EXPENSE_CATEGORIES = [
  "Salary",
  "Electricity",
  "Rent",
  "Transport",
  "Packaging",
  "Maintenance",
  "Raw Material",
  "Other",
];

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthKey() {
  return getTodayISO().slice(0, 7);
}

export function roundNumber(value, decimals = 2) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) return "₹0";
  const absFormatted = Math.abs(num).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
  return num < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
}

export function formatQuantity(quantity) {
  const rounded = roundNumber(quantity, 2);
  return `${rounded.toLocaleString("en-IN", { maximumFractionDigits: 2 })} KG`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "-";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts.map(Number);
  if (!year || !month || !day) return dateStr;
  const dateObj = new Date(year, month - 1, day);
  if (Number.isNaN(dateObj.getTime())) return dateStr;
  return dateObj.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getMonthKey(dateStr) {
  return typeof dateStr === "string" ? dateStr.slice(0, 7) : "";
}

export function formatMonthLabel(monthKey, short = false) {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) return monthKey || "";
  const [year, month] = monthKey.split("-").map(Number);
  const dateObj = new Date(year, month - 1, 1);
  return dateObj.toLocaleDateString("en-IN", {
    month: short ? "short" : "long",
    year: "numeric",
  });
}

export function isLowStockItem(item) {
  return Number(item?.quantity || 0) <= Number(item?.minStock || 0);
}

export function calculateStockSummary(stock = []) {
  const totalItems = stock.length;
  const totalQuantity = roundNumber(
    stock.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  );
  const lowStockItems = stock.filter(isLowStockItem);
  return {
    totalItems,
    totalQuantity,
    lowStockItems,
    lowStockCount: lowStockItems.length,
    inStockCount: totalItems - lowStockItems.length,
  };
}

export function calculatePurchasesSummary(purchases = []) {
  return {
    count: purchases.length,
    totalQuantity: roundNumber(
      purchases.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    ),
    totalAmount: roundNumber(
      purchases.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    ),
  };
}

export function calculateSalesSummary(sales = []) {
  return {
    count: sales.length,
    totalQuantity: roundNumber(
      sales.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    ),
    totalAmount: roundNumber(
      sales.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    ),
  };
}

export function calculateEmployeesSummary(employees = []) {
  const totalEmployees = employees.length;
  const totalMonthlySalary = roundNumber(
    employees.reduce((sum, emp) => sum + Number(emp.salary || 0), 0)
  );
  return {
    totalEmployees,
    activeEmployees: totalEmployees,
    totalMonthlySalary,
  };
}

export function calculateExpensesSummary(expenses = []) {
  const totalAmount = roundNumber(
    expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  );
  const categoryMap = new Map();

  expenses.forEach((item) => {
    const category = (item.category || "Other").trim() || "Other";
    const amount = Number(item.amount || 0);
    const current = categoryMap.get(category) || {
      category,
      amount: 0,
      count: 0,
    };
    current.amount = roundNumber(current.amount + amount);
    current.count += 1;
    categoryMap.set(category, current);
  });

  const byCategory = Array.from(categoryMap.values())
    .sort((a, b) => b.amount - a.amount)
    .map((entry) => ({
      ...entry,
      percentage:
        totalAmount > 0 ? roundNumber((entry.amount / totalAmount) * 100, 1) : 0,
    }));

  return {
    count: expenses.length,
    totalAmount,
    byCategory,
  };
}

export function filterRecordsByPeriod(
  records = [],
  { mode = "all", month = "", startDate = "", endDate = "" } = {},
  dateField = "date"
) {
  if (mode === "month" && month) {
    return records.filter((item) => getMonthKey(item[dateField]) === month);
  }
  if (mode === "range") {
    return records.filter((item) => {
      const val = item[dateField];
      if (!val) return false;
      if (startDate && val < startDate) return false;
      if (endDate && val > endDate) return false;
      return true;
    });
  }
  return records;
}

export function getRecentTransactions(
  { sales = [], purchases = [], expenses = [] },
  limit = 8
) {
  const combined = [
    ...sales.map((item) => ({
      key: `sale-${item.id}`,
      id: item.id,
      name: item.customer,
      detail: `${item.product} (${formatQuantity(item.quantity)})`,
      type: "Sale",
      date: item.date || "",
      amount: Number(item.amount || 0),
    })),
    ...purchases.map((item) => ({
      key: `purchase-${item.id}`,
      id: item.id,
      name: item.supplier,
      detail: `${item.material} (${formatQuantity(item.quantity)})`,
      type: "Purchase",
      date: item.date || "",
      amount: Number(item.amount || 0),
    })),
    ...expenses.map((item) => ({
      key: `expense-${item.id}`,
      id: item.id,
      name: item.category,
      detail: item.description || "Business expense",
      type: "Expense",
      date: item.date || "",
      amount: Number(item.amount || 0),
    })),
  ];

  combined.sort((a, b) => {
    const dateCompare = String(b.date).localeCompare(String(a.date));
    if (dateCompare !== 0) return dateCompare;
    return Number(b.id) - Number(a.id);
  });

  return limit ? combined.slice(0, limit) : combined;
}

export function getMonthlyPerformanceSeries(
  { sales = [], purchases = [], expenses = [] },
  yearFilter = "all"
) {
  const monthSet = new Set();
  const collect = (list) =>
    list.forEach((item) => {
      const key = getMonthKey(item.date);
      if (!key) return;
      if (yearFilter !== "all" && !key.startsWith(`${yearFilter}-`)) return;
      monthSet.add(key);
    });

  collect(sales);
  collect(purchases);
  collect(expenses);

  const months = Array.from(monthSet).sort((a, b) => a.localeCompare(b));

  return months.map((monthKey) => {
    const monthSales = roundNumber(
      sales
        .filter((s) => getMonthKey(s.date) === monthKey)
        .reduce((sum, s) => sum + Number(s.amount || 0), 0)
    );
    const monthPurchases = roundNumber(
      purchases
        .filter((p) => getMonthKey(p.date) === monthKey)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0)
    );
    const monthExpenses = roundNumber(
      expenses
        .filter((e) => getMonthKey(e.date) === monthKey)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0)
    );
    return {
      monthKey,
      month: formatMonthLabel(monthKey, true),
      sales: monthSales,
      purchases: monthPurchases,
      expenses: monthExpenses,
      net: roundNumber(monthSales - monthPurchases - monthExpenses),
    };
  });
}

export function getDailyBreakdown({ sales = [], purchases = [], expenses = [] }) {
  const dateSet = new Set();
  sales.forEach((s) => s.date && dateSet.add(s.date));
  purchases.forEach((p) => p.date && dateSet.add(p.date));
  expenses.forEach((e) => e.date && dateSet.add(e.date));

  return Array.from(dateSet)
    .sort((a, b) => b.localeCompare(a))
    .map((date) => {
      const daySales = roundNumber(
        sales
          .filter((s) => s.date === date)
          .reduce((sum, s) => sum + Number(s.amount || 0), 0)
      );
      const dayPurchases = roundNumber(
        purchases
          .filter((p) => p.date === date)
          .reduce((sum, p) => sum + Number(p.amount || 0), 0)
      );
      const dayExpenses = roundNumber(
        expenses
          .filter((e) => e.date === date)
          .reduce((sum, e) => sum + Number(e.amount || 0), 0)
      );
      return {
        date,
        sales: daySales,
        purchases: dayPurchases,
        expenses: dayExpenses,
        net: roundNumber(daySales - dayPurchases - dayExpenses),
      };
    });
}
