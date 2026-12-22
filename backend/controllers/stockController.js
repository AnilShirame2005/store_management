
import { query } from "../config/db.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { mapStockRow } from "../utils/formatters.js";
import { getOwnerUserId } from "../utils/ownerHelper.js";

// Public: Get all stock
export async function getAllStock(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { search, status } = req.query;

    let sql = `SELECT id, name, quantity, min_stock, created_at, updated_at
               FROM stock WHERE user_id = ?`;

    const params = [userId];

    if (search && String(search).trim()) {
      sql += " AND LOWER(name) LIKE LOWER(?)";
      params.push(`%${String(search).trim()}%`);
    }

    if (status === "low") sql += " AND quantity <= min_stock";
    else if (status === "good") sql += " AND quantity > min_stock";

    sql += " ORDER BY id ASC";

    const rows = await query(sql, params);

    return sendSuccess(
      res,
      200,
      "Stock records fetched successfully.",
      rows.map(mapStockRow)
    );
  } catch (err) {
    return next(err);
  }
}

// Public: Get stock by ID
export async function getStockById(req, res, next) {
  try {
    const userId = await getOwnerUserId();

    const rows = await query(
      `SELECT id, name, quantity, min_stock, created_at, updated_at
       FROM stock WHERE id = ? AND user_id = ? LIMIT 1`,
      [req.recordId, userId]
    );

    if (rows.length === 0) {
      throw new AppError("Stock item not found.", 404);
    }

    return sendSuccess(
      res,
      200,
      "Stock item fetched successfully.",
      mapStockRow(rows[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Create stock
export async function createStock(req, res, next) {
  try {
    const userId = req.user.id;
    const { name, quantity, minStock } = req.validatedBody;

    const existing = await query(
      `SELECT id FROM stock
       WHERE user_id = ? AND LOWER(name) = LOWER(?) LIMIT 1`,
      [userId, name]
    );

    if (existing.length > 0) {
      throw new AppError(`"${name}" already exists in stock.`, 409);
    }

    const result = await query(
      `INSERT INTO stock (user_id, name, quantity, min_stock)
       VALUES (?, ?, ?, ?)`,
      [userId, name, quantity, minStock]
    );

    const created = await query(
      `SELECT id, name, quantity, min_stock, created_at, updated_at
       FROM stock WHERE id = ? AND user_id = ? LIMIT 1`,
      [result.insertId, userId]
    );

    return sendSuccess(
      res,
      201,
      "Stock item created successfully.",
      mapStockRow(created[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Update stock
export async function updateStock(req, res, next) {
  try {
    const userId = req.user.id;
    const stockId = req.recordId;
    const { name, quantity, minStock } = req.validatedBody;

    const existingItem = await query(
      "SELECT id FROM stock WHERE id = ? AND user_id = ? LIMIT 1",
      [stockId, userId]
    );

    if (existingItem.length === 0) {
      throw new AppError("Stock item not found.", 404);
    }

    const duplicate = await query(
      `SELECT id FROM stock
       WHERE user_id = ? AND LOWER(name) = LOWER(?) AND id != ?
       LIMIT 1`,
      [userId, name, stockId]
    );

    if (duplicate.length > 0) {
      throw new AppError(`"${name}" already exists in stock.`, 409);
    }

    await query(
      `UPDATE stock
       SET name = ?, quantity = ?, min_stock = ?
       WHERE id = ? AND user_id = ?`,
      [name, quantity, minStock, stockId, userId]
    );

    const updated = await query(
      `SELECT id, name, quantity, min_stock, created_at, updated_at
       FROM stock WHERE id = ? AND user_id = ? LIMIT 1`,
      [stockId, userId]
    );

    return sendSuccess(
      res,
      200,
      "Stock item updated successfully.",
      mapStockRow(updated[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Delete stock
export async function deleteStock(req, res, next) {
  try {
    const result = await query(
      "DELETE FROM stock WHERE id = ? AND user_id = ?",
      [req.recordId, req.user.id]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Stock item not found.", 404);
    }

    return sendSuccess(res, 200, "Stock item deleted successfully.");
  } catch (err) {
    return next(err);
  }
}
