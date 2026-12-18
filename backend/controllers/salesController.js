import { query } from "../config/db.js";
import { buildDateFilterClause } from "../services/calculationService.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { mapSaleRow } from "../utils/formatters.js";

export async function getAllSales(req, res, next) {
  try {
    const userId = req.user.id;
    const { search, month, startDate, endDate } = req.query;

    const dateFilter = buildDateFilterClause("sale_date", {
      month,
      startDate,
      endDate,
    });

    let sql = `SELECT id, customer, product, quantity, amount, sale_date, created_at, updated_at
               FROM sales
               WHERE user_id = ?${dateFilter.sql}`;
    const params = [userId, ...dateFilter.params];

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      sql +=
        " AND (LOWER(customer) LIKE LOWER(?) OR LOWER(product) LIKE LOWER(?) OR DATE_FORMAT(sale_date, '%Y-%m-%d') LIKE ?)";
      params.push(term, term, term);
    }

    sql += " ORDER BY sale_date DESC, id DESC";

    const rows = await query(sql, params);
    return sendSuccess(
      res,
      200,
      "Sales fetched successfully.",
      rows.map(mapSaleRow)
    );
  } catch (err) {
    return next(err);
  }
}

export async function getSaleById(req, res, next) {
  try {
    const rows = await query(
      `SELECT id, customer, product, quantity, amount, sale_date, created_at, updated_at
       FROM sales
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [req.recordId, req.user.id]
    );

    if (rows.length === 0) {
      throw new AppError("Sale record not found.", 404);
    }

    return sendSuccess(
      res,
      200,
      "Sale record fetched successfully.",
      mapSaleRow(rows[0])
    );
  } catch (err) {
    return next(err);
  }
}

export async function createSale(req, res, next) {
  try {
    const userId = req.user.id;
    const { customer, product, quantity, amount, date } = req.validatedBody;

    const result = await query(
      `INSERT INTO sales (user_id, customer, product, quantity, amount, sale_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, customer, product, quantity, amount, date]
    );

    const created = await query(
      `SELECT id, customer, product, quantity, amount, sale_date, created_at, updated_at
       FROM sales WHERE id = ? LIMIT 1`,
      [result.insertId]
    );

    return sendSuccess(
      res,
      201,
      "Sale created successfully.",
      mapSaleRow(created[0])
    );
  } catch (err) {
    return next(err);
  }
}

export async function updateSale(req, res, next) {
  try {
    const userId = req.user.id;
    const saleId = req.recordId;
    const { customer, product, quantity, amount, date } = req.validatedBody;

    const result = await query(
      `UPDATE sales
       SET customer = ?, product = ?, quantity = ?, amount = ?, sale_date = ?
       WHERE id = ? AND user_id = ?`,
      [customer, product, quantity, amount, date, saleId, userId]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Sale record not found.", 404);
    }

    const updated = await query(
      `SELECT id, customer, product, quantity, amount, sale_date, created_at, updated_at
       FROM sales WHERE id = ? AND user_id = ? LIMIT 1`,
      [saleId, userId]
    );

    return sendSuccess(
      res,
      200,
      "Sale updated successfully.",
      mapSaleRow(updated[0])
    );
  } catch (err) {
    return next(err);
  }
}

export async function deleteSale(req, res, next) {
  try {
    const result = await query(
      "DELETE FROM sales WHERE id = ? AND user_id = ?",
      [req.recordId, req.user.id]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Sale record not found.", 404);
    }

    return sendSuccess(res, 200, "Sale deleted successfully.");
  } catch (err) {
    return next(err);
  }
}
