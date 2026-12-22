
import { query } from "../config/db.js";
import { buildDateFilterClause } from "../services/calculationService.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { mapExpenseRow } from "../utils/formatters.js";
import { getOwnerUserId } from "../utils/ownerHelper.js";

// Public: Get all expenses
export async function getAllExpenses(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { search, category, month, startDate, endDate } = req.query;

    const dateFilter = buildDateFilterClause("expense_date", {
      month,
      startDate,
      endDate,
    });

    let sql = `SELECT id, category, description, amount, expense_date, created_at, updated_at
               FROM expenses
               WHERE user_id = ?${dateFilter.sql}`;

    const params = [userId, ...dateFilter.params];

    if (category && category !== "all" && String(category).trim()) {
      sql += " AND category = ?";
      params.push(String(category).trim());
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;

      sql +=
        " AND (LOWER(category) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?) OR DATE_FORMAT(expense_date, '%Y-%m-%d') LIKE ?)";

      params.push(term, term, term);
    }

    sql += " ORDER BY expense_date DESC, id DESC";

    const rows = await query(sql, params);

    return sendSuccess(
      res,
      200,
      "Expenses fetched successfully.",
      rows.map(mapExpenseRow)
    );
  } catch (err) {
    return next(err);
  }
}

// Public: Get expense by ID
export async function getExpenseById(req, res, next) {
  try {
    const userId = await getOwnerUserId();

    const rows = await query(
      `SELECT id, category, description, amount, expense_date, created_at, updated_at
       FROM expenses
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [req.recordId, userId]
    );

    if (rows.length === 0) {
      throw new AppError("Expense record not found.", 404);
    }

    return sendSuccess(
      res,
      200,
      "Expense record fetched successfully.",
      mapExpenseRow(rows[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Create expense
export async function createExpense(req, res, next) {
  try {
    const userId = req.user.id;
    const { category, description, amount, date } = req.validatedBody;

    const result = await query(
      `INSERT INTO expenses (user_id, category, description, amount, expense_date)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, category, description, amount, date]
    );

    const created = await query(
      `SELECT id, category, description, amount, expense_date, created_at, updated_at
       FROM expenses WHERE id = ? AND user_id = ? LIMIT 1`,
      [result.insertId, userId]
    );

    return sendSuccess(
      res,
      201,
      "Expense created successfully.",
      mapExpenseRow(created[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Update expense
export async function updateExpense(req, res, next) {
  try {
    const userId = req.user.id;
    const expenseId = req.recordId;
    const { category, description, amount, date } = req.validatedBody;

    const result = await query(
      `UPDATE expenses
       SET category = ?, description = ?, amount = ?, expense_date = ?
       WHERE id = ? AND user_id = ?`,
      [category, description, amount, date, expenseId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Expense record not found.", 404);
    }

    const updated = await query(
      `SELECT id, category, description, amount, expense_date, created_at, updated_at
       FROM expenses WHERE id = ? AND user_id = ? LIMIT 1`,
      [expenseId, userId]
    );

    return sendSuccess(
      res,
      200,
      "Expense updated successfully.",
      mapExpenseRow(updated[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Delete expense
export async function deleteExpense(req, res, next) {
  try {
    const result = await query(
      "DELETE FROM expenses WHERE id = ? AND user_id = ?",
      [req.recordId, req.user.id]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Expense record not found.", 404);
    }

    return sendSuccess(res, 200, "Expense deleted successfully.");
  } catch (err) {
    return next(err);
  }
}
