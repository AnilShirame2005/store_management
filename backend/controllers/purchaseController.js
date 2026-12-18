import { query } from "../config/db.js";
import { buildDateFilterClause } from "../services/calculationService.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { mapPurchaseRow } from "../utils/formatters.js";

export async function getAllPurchases(req, res, next) {
  try {
    const userId = req.user.id;
    const { search, month, startDate, endDate } = req.query;

    const dateFilter = buildDateFilterClause("purchase_date", {
      month,
      startDate,
      endDate,
    });

    let sql = `SELECT id, supplier, material, quantity, amount, purchase_date, created_at, updated_at
               FROM purchases
               WHERE user_id = ?${dateFilter.sql}`;
    const params = [userId, ...dateFilter.params];

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      sql +=
        " AND (LOWER(supplier) LIKE LOWER(?) OR LOWER(material) LIKE LOWER(?) OR DATE_FORMAT(purchase_date, '%Y-%m-%d') LIKE ?)";
      params.push(term, term, term);
    }

    sql += " ORDER BY purchase_date DESC, id DESC";

    const rows = await query(sql, params);
    return sendSuccess(
      res,
      200,
      "Purchases fetched successfully.",
      rows.map(mapPurchaseRow)
    );
  } catch (err) {
    return next(err);
  }
}

export async function getPurchaseById(req, res, next) {
  try {
    const rows = await query(
      `SELECT id, supplier, material, quantity, amount, purchase_date, created_at, updated_at
       FROM purchases
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [req.recordId, req.user.id]
    );

    if (rows.length === 0) {
      throw new AppError("Purchase record not found.", 404);
    }

    return sendSuccess(
      res,
      200,
      "Purchase record fetched successfully.",
      mapPurchaseRow(rows[0])
    );
  } catch (err) {
    return next(err);
  }
}

export async function createPurchase(req, res, next) {
  try {
    const userId = req.user.id;
    const { supplier, material, quantity, amount, date } = req.validatedBody;

    const result = await query(
      `INSERT INTO purchases (user_id, supplier, material, quantity, amount, purchase_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, supplier, material, quantity, amount, date]
    );

    const created = await query(
      `SELECT id, supplier, material, quantity, amount, purchase_date, created_at, updated_at
       FROM purchases WHERE id = ? LIMIT 1`,
      [result.insertId]
    );

    return sendSuccess(
      res,
      201,
      "Purchase created successfully.",
      mapPurchaseRow(created[0])
    );
  } catch (err) {
    return next(err);
  }
}

export async function updatePurchase(req, res, next) {
  try {
    const userId = req.user.id;
    const purchaseId = req.recordId;
    const { supplier, material, quantity, amount, date } = req.validatedBody;

    const result = await query(
      `UPDATE purchases
       SET supplier = ?, material = ?, quantity = ?, amount = ?, purchase_date = ?
       WHERE id = ? AND user_id = ?`,
      [supplier, material, quantity, amount, date, purchaseId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Purchase record not found.", 404);
    }

    const updated = await query(
      `SELECT id, supplier, material, quantity, amount, purchase_date, created_at, updated_at
       FROM purchases WHERE id = ? AND user_id = ? LIMIT 1`,
      [purchaseId, userId]
    );

    return sendSuccess(
      res,
      200,
      "Purchase updated successfully.",
      mapPurchaseRow(updated[0])
    );
  } catch (err) {
    return next(err);
  }
}

export async function deletePurchase(req, res, next) {
  try {
    const result = await query(
      "DELETE FROM purchases WHERE id = ? AND user_id = ?",
      [req.recordId, req.user.id]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Purchase record not found.", 404);
    }

    return sendSuccess(res, 200, "Purchase deleted successfully.");
  } catch (err) {
    return next(err);
  }
}
