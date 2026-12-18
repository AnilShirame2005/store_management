import { query } from "../config/db.js";
import { AppError } from "../utils/appError.js";
import { formatMonthLabel, mapStockRow, roundNumber } from "../utils/formatters.js";
import { isValidMonthKey, validateISODate } from "../utils/validators.js";

export function buildDateFilterClause(dateColumn, { month, startDate, endDate } = {}) {
  const clauses = [];
  const params = [];

  if (month) {
    if (!isValidMonthKey(month)) {
      throw new AppError("month filter must be in YYYY-MM format.", 400);
    }
    const [year, mon] = month.split("-").map(Number);
    const firstDay = `${year}-${String(mon).padStart(2, "0")}-01`;
    const lastDayDate = new Date(Date.UTC(year, mon, 0));
    const lastDay = lastDayDate.toISOString().slice(0, 10);
    clauses.push(`${dateColumn} >= ? AND ${dateColumn} <= ?`);
    params.push(firstDay, lastDay);
  } else {
    if (startDate) {
      const startRes = validateISODate(startDate, "startDate");
      if (startRes.error) throw new AppError(startRes.error, 400);
      clauses.push(`${dateColumn} >= ?`);
      params.push(startRes.value);
    }
    if (endDate) {
      const endRes = validateISODate(endDate, "endDate");
      if (endRes.error) throw new AppError(endRes.error, 400);
      clauses.push(`${dateColumn} <= ?`);
      params.push(endRes.value);
    }
  }

  return {
    sql: clauses.length > 0 ? ` AND ${clauses.join(" AND ")}` : "",
    params,
  };
}

export async function getDashboardSummary(userId, filters = {}) {
  const purchaseDateFilter = buildDateFilterClause("purchase_date", filters);
  const salesDateFilter = buildDateFilterClause("sale_date", filters);
  const expenseDateFilter = buildDateFilterClause("expense_date", filters);

  const [
    stockRows,
    purchaseRows,
    salesRows,
    employeeRows,
    expenseRows,
    expenseCategoryRows,
  ] = await Promise.all([
    query(
      `SELECT
        COUNT(*) AS totalItems,
        COALESCE(SUM(quantity), 0) AS totalQuantity,
        COALESCE(SUM(CASE WHEN quantity <= min_stock THEN 1 ELSE 0 END), 0) AS lowStockCount
       FROM stock
       WHERE user_id = ?`,
      [userId]
    ),
    query(
      `SELECT
        COUNT(*) AS count,
        COALESCE(SUM(quantity), 0) AS totalQuantity,
        COALESCE(SUM(amount), 0) AS totalAmount
       FROM purchases
       WHERE user_id = ?${purchaseDateFilter.sql}`,
      [userId, ...purchaseDateFilter.params]
    ),
    query(
      `SELECT
        COUNT(*) AS count,
        COALESCE(SUM(quantity), 0) AS totalQuantity,
        COALESCE(SUM(amount), 0) AS totalAmount
       FROM sales
       WHERE user_id = ?${salesDateFilter.sql}`,
      [userId, ...salesDateFilter.params]
    ),
    query(
      `SELECT
        COUNT(*) AS totalEmployees,
        COALESCE(SUM(salary), 0) AS totalMonthlySalary
       FROM employees
       WHERE user_id = ?`,
      [userId]
    ),
    query(
      `SELECT
        COUNT(*) AS count,
        COALESCE(SUM(amount), 0) AS totalAmount
       FROM expenses
       WHERE user_id = ?${expenseDateFilter.sql}`,
      [userId, ...expenseDateFilter.params]
    ),
    query(
      `SELECT
        category,
        COUNT(*) AS count,
        COALESCE(SUM(amount), 0) AS amount
       FROM expenses
       WHERE user_id = ?${expenseDateFilter.sql}
       GROUP BY category
       ORDER BY amount DESC, category ASC`,
      [userId, ...expenseDateFilter.params]
    ),
  ]);

  const stockStats = stockRows[0] || {};
  const purchaseStats = purchaseRows[0] || {};
  const salesStats = salesRows[0] || {};
  const employeeStats = employeeRows[0] || {};
  const expenseStats = expenseRows[0] || {};

  const totalItems = Number(stockStats.totalItems || 0);
  const lowStockCount = Number(stockStats.lowStockCount || 0);
  const totalSalesAmount = roundNumber(salesStats.totalAmount || 0);
  const totalPurchasesAmount = roundNumber(purchaseStats.totalAmount || 0);
  const totalExpensesAmount = roundNumber(expenseStats.totalAmount || 0);

  const byCategory = expenseCategoryRows.map((row) => {
    const amount = roundNumber(row.amount || 0);
    return {
      category: row.category,
      count: Number(row.count || 0),
      amount,
      percentage:
        totalExpensesAmount > 0
          ? roundNumber((amount / totalExpensesAmount) * 100, 1)
          : 0,
    };
  });

  return {
    stock: {
      totalItems,
      totalQuantity: roundNumber(stockStats.totalQuantity || 0),
      lowStockCount,
      inStockCount: Math.max(0, totalItems - lowStockCount),
    },
    purchases: {
      count: Number(purchaseStats.count || 0),
      totalQuantity: roundNumber(purchaseStats.totalQuantity || 0),
      totalAmount: totalPurchasesAmount,
    },
    sales: {
      count: Number(salesStats.count || 0),
      totalQuantity: roundNumber(salesStats.totalQuantity || 0),
      totalAmount: totalSalesAmount,
    },
    employees: {
      totalEmployees: Number(employeeStats.totalEmployees || 0),
      activeEmployees: Number(employeeStats.totalEmployees || 0),
      totalMonthlySalary: roundNumber(employeeStats.totalMonthlySalary || 0),
    },
    expenses: {
      count: Number(expenseStats.count || 0),
      totalAmount: totalExpensesAmount,
      byCategory,
    },
    netAmount: roundNumber(
      totalSalesAmount - totalPurchasesAmount - totalExpensesAmount
    ),
  };
}

export async function getMonthlyPerformance(userId, { year } = {}) {
  const yearClause = (col) => {
    if (!year || year === "all") return { sql: "", params: [] };
    if (!/^\d{4}$/.test(String(year))) {
      throw new AppError("year parameter must be a 4-digit year.", 400);
    }
    return {
      sql: ` AND ${col} >= ? AND ${col} <= ?`,
      params: [`${year}-01-01`, `${year}-12-31`],
    };
  };

  const salesYr = yearClause("sale_date");
  const purchYr = yearClause("purchase_date");
  const expYr = yearClause("expense_date");

  const [salesMonthly, purchaseMonthly, expenseMonthly] = await Promise.all([
    query(
      `SELECT DATE_FORMAT(sale_date, '%Y-%m') AS monthKey, COALESCE(SUM(amount), 0) AS total
       FROM sales WHERE user_id = ?${salesYr.sql}
       GROUP BY monthKey`,
      [userId, ...salesYr.params]
    ),
    query(
      `SELECT DATE_FORMAT(purchase_date, '%Y-%m') AS monthKey, COALESCE(SUM(amount), 0) AS total
       FROM purchases WHERE user_id = ?${purchYr.sql}
       GROUP BY monthKey`,
      [userId, ...purchYr.params]
    ),
    query(
      `SELECT DATE_FORMAT(expense_date, '%Y-%m') AS monthKey, COALESCE(SUM(amount), 0) AS total
       FROM expenses WHERE user_id = ?${expYr.sql}
       GROUP BY monthKey`,
      [userId, ...expYr.params]
    ),
  ]);

  const monthMap = new Map();
  const ensureMonth = (monthKey) => {
    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, {
        monthKey,
        month: formatMonthLabel(monthKey, true),
        sales: 0,
        purchases: 0,
        expenses: 0,
        net: 0,
      });
    }
    return monthMap.get(monthKey);
  };

  salesMonthly.forEach((r) => {
    if (r.monthKey) ensureMonth(r.monthKey).sales = roundNumber(r.total);
  });
  purchaseMonthly.forEach((r) => {
    if (r.monthKey) ensureMonth(r.monthKey).purchases = roundNumber(r.total);
  });
  expenseMonthly.forEach((r) => {
    if (r.monthKey) ensureMonth(r.monthKey).expenses = roundNumber(r.total);
  });

  return Array.from(monthMap.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .map((entry) => ({
      ...entry,
      net: roundNumber(entry.sales - entry.purchases - entry.expenses),
    }));
}

export async function getDailySummary(userId, filters = {}) {
  const salesFilter = buildDateFilterClause("sale_date", filters);
  const purchaseFilter = buildDateFilterClause("purchase_date", filters);
  const expenseFilter = buildDateFilterClause("expense_date", filters);

  const [salesDaily, purchaseDaily, expenseDaily] = await Promise.all([
    query(
      `SELECT DATE_FORMAT(sale_date, '%Y-%m-%d') AS date, COALESCE(SUM(amount), 0) AS total
       FROM sales WHERE user_id = ?${salesFilter.sql}
       GROUP BY date`,
      [userId, ...salesFilter.params]
    ),
    query(
      `SELECT DATE_FORMAT(purchase_date, '%Y-%m-%d') AS date, COALESCE(SUM(amount), 0) AS total
       FROM purchases WHERE user_id = ?${purchaseFilter.sql}
       GROUP BY date`,
      [userId, ...purchaseFilter.params]
    ),
    query(
      `SELECT DATE_FORMAT(expense_date, '%Y-%m-%d') AS date, COALESCE(SUM(amount), 0) AS total
       FROM expenses WHERE user_id = ?${expenseFilter.sql}
       GROUP BY date`,
      [userId, ...expenseFilter.params]
    ),
  ]);

  const dateMap = new Map();
  const ensureDate = (date) => {
    if (!dateMap.has(date)) {
      dateMap.set(date, {
        date,
        sales: 0,
        purchases: 0,
        expenses: 0,
        net: 0,
      });
    }
    return dateMap.get(date);
  };

  salesDaily.forEach((r) => {
    if (r.date) ensureDate(r.date).sales = roundNumber(r.total);
  });
  purchaseDaily.forEach((r) => {
    if (r.date) ensureDate(r.date).purchases = roundNumber(r.total);
  });
  expenseDaily.forEach((r) => {
    if (r.date) ensureDate(r.date).expenses = roundNumber(r.total);
  });

  return Array.from(dateMap.values())
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((row) => ({
      ...row,
      net: roundNumber(row.sales - row.purchases - row.expenses),
    }));
}

export async function getRecentTransactions(userId, limit = 8) {
  const safeLimit = Math.min(Math.max(Number(limit) || 8, 1), 100);

  const rows = await query(
    `SELECT * FROM (
      SELECT
        id,
        CONCAT('sale-', id) AS txKey,
        customer AS name,
        CONCAT(product, ' (', TRIM(TRAILING '.00' FROM CAST(quantity AS CHAR)), ' KG)') AS detail,
        'Sale' AS type,
        sale_date AS date,
        amount
      FROM sales
      WHERE user_id = ?
      UNION ALL
      SELECT
        id,
        CONCAT('purchase-', id) AS txKey,
        supplier AS name,
        CONCAT(material, ' (', TRIM(TRAILING '.00' FROM CAST(quantity AS CHAR)), ' KG)') AS detail,
        'Purchase' AS type,
        purchase_date AS date,
        amount
      FROM purchases
      WHERE user_id = ?
      UNION ALL
      SELECT
        id,
        CONCAT('expense-', id) AS txKey,
        category AS name,
        CASE WHEN description = '' THEN 'Business expense' ELSE description END AS detail,
        'Expense' AS type,
        expense_date AS date,
        amount
      FROM expenses
      WHERE user_id = ?
    ) AS combined
    ORDER BY date DESC, id DESC
    LIMIT ?`,
    [userId, userId, userId, safeLimit]
  );

  return rows.map((r) => ({
    id: Number(r.id),
    key: r.txKey,
    name: r.name,
    detail: r.detail,
    type: r.type,
    date: String(r.date).slice(0, 10),
    amount: roundNumber(r.amount),
  }));
}

export async function getLowStockItems(userId) {
  const rows = await query(
    `SELECT id, name, quantity, min_stock, created_at, updated_at
     FROM stock
     WHERE user_id = ? AND quantity <= min_stock
     ORDER BY (min_stock - quantity) DESC, name ASC`,
    [userId]
  );
  return rows.map(mapStockRow);
}
