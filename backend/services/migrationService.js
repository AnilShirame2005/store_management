import { withTransaction } from "../config/db.js";
import { AppError } from "../utils/appError.js";
import {
  validateEmployeePayload,
  validateExpensePayload,
  validatePurchasePayload,
  validateSalePayload,
  validateStockPayload,
} from "../utils/validators.js";

const MAX_ITEMS_PER_MODULE = 1000;

function createCollectionReport() {
  return {
    received: 0,
    inserted: 0,
    skippedDuplicates: 0,
    failed: 0,
    errors: [],
  };
}

export async function importBusinessData(userId, payload = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new AppError("Import payload must be a JSON object.", 400);
  }

  const collections = ["stock", "purchases", "sales", "employees", "expenses"];
  const hasAnyArray = collections.some((key) => Array.isArray(payload[key]));

  if (!hasAnyArray) {
    throw new AppError(
      "Import payload must include at least one array (stock, purchases, sales, employees, expenses).",
      400
    );
  }

  for (const key of collections) {
    if (payload[key] !== undefined && !Array.isArray(payload[key])) {
      throw new AppError(`"${key}" must be an array.`, 400);
    }
    if (Array.isArray(payload[key]) && payload[key].length > MAX_ITEMS_PER_MODULE) {
      throw new AppError(
        `"${key}" exceeds maximum batch size of ${MAX_ITEMS_PER_MODULE} records.`,
        400
      );
    }
  }

  return withTransaction(async (connection) => {
    const details = {
      stock: createCollectionReport(),
      purchases: createCollectionReport(),
      sales: createCollectionReport(),
      employees: createCollectionReport(),
      expenses: createCollectionReport(),
    };

    // 1. Stock
    const stockItems = payload.stock || [];
    details.stock.received = stockItems.length;
    for (let i = 0; i < stockItems.length; i += 1) {
      const validation = validateStockPayload(stockItems[i]);
      if (validation.error) {
        details.stock.failed += 1;
        details.stock.errors.push({ index: i, reason: validation.error });
        continue;
      }
      const { name, quantity, minStock } = validation.data;
      const [existing] = await connection.execute(
        "SELECT id FROM stock WHERE user_id = ? AND LOWER(name) = LOWER(?) LIMIT 1",
        [userId, name]
      );
      if (existing.length > 0) {
        details.stock.skippedDuplicates += 1;
        continue;
      }
      await connection.execute(
        "INSERT INTO stock (user_id, name, quantity, min_stock) VALUES (?, ?, ?, ?)",
        [userId, name, quantity, minStock]
      );
      details.stock.inserted += 1;
    }

    // 2. Purchases
    const purchaseItems = payload.purchases || [];
    details.purchases.received = purchaseItems.length;
    for (let i = 0; i < purchaseItems.length; i += 1) {
      const validation = validatePurchasePayload(purchaseItems[i]);
      if (validation.error) {
        details.purchases.failed += 1;
        details.purchases.errors.push({ index: i, reason: validation.error });
        continue;
      }
      const { supplier, material, quantity, amount, date } = validation.data;
      const [existing] = await connection.execute(
        `SELECT id FROM purchases
         WHERE user_id = ? AND LOWER(supplier) = LOWER(?) AND LOWER(material) = LOWER(?)
           AND quantity = ? AND amount = ? AND purchase_date = ?
         LIMIT 1`,
        [userId, supplier, material, quantity, amount, date]
      );
      if (existing.length > 0) {
        details.purchases.skippedDuplicates += 1;
        continue;
      }
      await connection.execute(
        `INSERT INTO purchases (user_id, supplier, material, quantity, amount, purchase_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, supplier, material, quantity, amount, date]
      );
      details.purchases.inserted += 1;
    }

    // 3. Sales
    const salesItems = payload.sales || [];
    details.sales.received = salesItems.length;
    for (let i = 0; i < salesItems.length; i += 1) {
      const validation = validateSalePayload(salesItems[i]);
      if (validation.error) {
        details.sales.failed += 1;
        details.sales.errors.push({ index: i, reason: validation.error });
        continue;
      }
      const { customer, product, quantity, amount, date } = validation.data;
      const [existing] = await connection.execute(
        `SELECT id FROM sales
         WHERE user_id = ? AND LOWER(customer) = LOWER(?) AND LOWER(product) = LOWER(?)
           AND quantity = ? AND amount = ? AND sale_date = ?
         LIMIT 1`,
        [userId, customer, product, quantity, amount, date]
      );
      if (existing.length > 0) {
        details.sales.skippedDuplicates += 1;
        continue;
      }
      await connection.execute(
        `INSERT INTO sales (user_id, customer, product, quantity, amount, sale_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, customer, product, quantity, amount, date]
      );
      details.sales.inserted += 1;
    }

    // 4. Employees
    const employeeItems = payload.employees || [];
    details.employees.received = employeeItems.length;
    for (let i = 0; i < employeeItems.length; i += 1) {
      const validation = validateEmployeePayload(employeeItems[i]);
      if (validation.error) {
        details.employees.failed += 1;
        details.employees.errors.push({ index: i, reason: validation.error });
        continue;
      }
      const { name, mobile, role, salary, joiningDate } = validation.data;
      const [existing] = await connection.execute(
        "SELECT id FROM employees WHERE user_id = ? AND mobile = ? LIMIT 1",
        [userId, mobile]
      );
      if (existing.length > 0) {
        details.employees.skippedDuplicates += 1;
        continue;
      }
      await connection.execute(
        `INSERT INTO employees (user_id, name, mobile, role, salary, joining_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, name, mobile, role, salary, joiningDate]
      );
      details.employees.inserted += 1;
    }

    // 5. Expenses
    const expenseItems = payload.expenses || [];
    details.expenses.received = expenseItems.length;
    for (let i = 0; i < expenseItems.length; i += 1) {
      const validation = validateExpensePayload(expenseItems[i]);
      if (validation.error) {
        details.expenses.failed += 1;
        details.expenses.errors.push({ index: i, reason: validation.error });
        continue;
      }
      const { category, description, amount, date } = validation.data;
      const [existing] = await connection.execute(
        `SELECT id FROM expenses
         WHERE user_id = ? AND LOWER(category) = LOWER(?) AND LOWER(description) = LOWER(?)
           AND amount = ? AND expense_date = ?
         LIMIT 1`,
        [userId, category, description, amount, date]
      );
      if (existing.length > 0) {
        details.expenses.skippedDuplicates += 1;
        continue;
      }
      await connection.execute(
        `INSERT INTO expenses (user_id, category, description, amount, expense_date)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, category, description, amount, date]
      );
      details.expenses.inserted += 1;
    }

    const totals = collections.reduce(
      (acc, key) => ({
        received: acc.received + details[key].received,
        inserted: acc.inserted + details[key].inserted,
        skippedDuplicates:
          acc.skippedDuplicates + details[key].skippedDuplicates,
        failed: acc.failed + details[key].failed,
      }),
      { received: 0, inserted: 0, skippedDuplicates: 0, failed: 0 }
    );

    return { totals, details };
  });
}
