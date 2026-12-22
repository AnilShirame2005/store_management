
import { query, withTransaction } from "../config/db.js";
import { buildDateFilterClause } from "../services/calculationService.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { mapSaleRow } from "../utils/formatters.js";
import { getOwnerUserId } from "../utils/ownerHelper.js";

const SALE_COLUMNS = `
  id, customer, product, quantity, amount, sale_date,
  mobile, stock_id, paid_amount, balance,
  payment_status, payments, created_at, updated_at
`;

async function deductStock(connection, userId, stockId, quantity) {
  const [rows] = await connection.execute(
    `SELECT id, quantity
     FROM stock
     WHERE id = ? AND user_id = ?
     LIMIT 1 FOR UPDATE`,
    [stockId, userId]
  );

  if (rows.length === 0) {
    throw new AppError("Selected stock item was not found.", 404);
  }

  if (Number(rows[0].quantity) < Number(quantity)) {
    throw new AppError("Insufficient stock quantity for this sale.", 409);
  }

  await connection.execute(
    `UPDATE stock
     SET quantity = quantity - ?
     WHERE id = ? AND user_id = ?`,
    [quantity, stockId, userId]
  );
}

async function restoreStock(connection, userId, stockId, quantity) {
  if (!stockId) return;

  const [rows] = await connection.execute(
    `SELECT id
     FROM stock
     WHERE id = ? AND user_id = ?
     LIMIT 1 FOR UPDATE`,
    [stockId, userId]
  );

  if (rows.length === 0) {
    throw new AppError(
      "Original stock item was not found. Sale cannot be changed safely.",
      409
    );
  }

  await connection.execute(
    `UPDATE stock
     SET quantity = quantity + ?
     WHERE id = ? AND user_id = ?`,
    [quantity, stockId, userId]
  );
}

// Public: Get all sales
export async function getAllSales(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { search, month, startDate, endDate } = req.query;

    const dateFilter = buildDateFilterClause("sale_date", {
      month,
      startDate,
      endDate,
    });

    let sql = `SELECT ${SALE_COLUMNS}
               FROM sales
               WHERE user_id = ?${dateFilter.sql}`;

    const params = [userId, ...dateFilter.params];

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;

      sql += ` AND (
        LOWER(customer) LIKE LOWER(?)
        OR LOWER(product) LIKE LOWER(?)
        OR mobile LIKE ?
        OR DATE_FORMAT(sale_date, '%Y-%m-%d') LIKE ?
      )`;

      params.push(term, term, term, term);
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

// Public: Get sale by ID
export async function getSaleById(req, res, next) {
  try {
    const userId = await getOwnerUserId();

    const rows = await query(
      `SELECT ${SALE_COLUMNS}
       FROM sales
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [req.recordId, userId]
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

// Owner only: Create sale
export async function createSale(req, res, next) {
  try {
    const userId = req.user.id;

    const {
      customer,
      product,
      quantity,
      amount,
      date,
      mobile,
      stockId,
      paidAmount,
      balance,
      paymentStatus,
      payments,
    } = req.validatedBody;

    const created = await withTransaction(async (connection) => {
      if (stockId) {
        await deductStock(connection, userId, stockId, quantity);
      }

      const [result] = await connection.execute(
        `INSERT INTO sales (
          user_id, customer, product, quantity, amount, sale_date,
          mobile, stock_id, paid_amount, balance,
          payment_status, payments, stock_applied
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          customer,
          product,
          quantity,
          amount,
          date,
          mobile || null,
          stockId,
          paidAmount,
          balance,
          paymentStatus,
          JSON.stringify(payments || []),
          stockId ? 1 : 0,
        ]
      );

      const [rows] = await connection.execute(
        `SELECT ${SALE_COLUMNS}
         FROM sales
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [result.insertId, userId]
      );

      return rows[0];
    });

    return sendSuccess(
      res,
      201,
      "Sale created successfully.",
      mapSaleRow(created)
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Update sale
export async function updateSale(req, res, next) {
  try {
    const userId = req.user.id;
    const saleId = req.recordId;

    const {
      customer,
      product,
      quantity,
      amount,
      date,
      mobile,
      stockId,
      paidAmount,
      balance,
      paymentStatus,
      payments,
    } = req.validatedBody;

    const updated = await withTransaction(async (connection) => {
      const [existingRows] = await connection.execute(
        `SELECT stock_id, quantity, stock_applied
         FROM sales
         WHERE id = ? AND user_id = ?
         LIMIT 1 FOR UPDATE`,
        [saleId, userId]
      );

      if (existingRows.length === 0) {
        throw new AppError("Sale record not found.", 404);
      }

      const oldSale = existingRows[0];

      if (Number(oldSale.stock_applied) === 1) {
        await restoreStock(
          connection,
          userId,
          oldSale.stock_id,
          oldSale.quantity
        );

        if (!stockId) {
          throw new AppError(
            "Please select a stock item for this sale.",
            400
          );
        }

        await deductStock(connection, userId, stockId, quantity);
      }

      await connection.execute(
        `UPDATE sales
         SET customer = ?, product = ?, quantity = ?, amount = ?,
             sale_date = ?, mobile = ?, stock_id = ?,
             paid_amount = ?, balance = ?, payment_status = ?,
             payments = ?
         WHERE id = ? AND user_id = ?`,
        [
          customer,
          product,
          quantity,
          amount,
          date,
          mobile || null,
          stockId,
          paidAmount,
          balance,
          paymentStatus,
          JSON.stringify(payments || []),
          saleId,
          userId,
        ]
      );

      const [rows] = await connection.execute(
        `SELECT ${SALE_COLUMNS}
         FROM sales
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [saleId, userId]
      );

      return rows[0];
    });

    return sendSuccess(
      res,
      200,
      "Sale updated successfully.",
      mapSaleRow(updated)
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Delete sale
export async function deleteSale(req, res, next) {
  try {
    const userId = req.user.id;
    const saleId = req.recordId;

    await withTransaction(async (connection) => {
      const [rows] = await connection.execute(
        `SELECT stock_id, quantity, stock_applied
         FROM sales
         WHERE id = ? AND user_id = ?
         LIMIT 1 FOR UPDATE`,
        [saleId, userId]
      );

      if (rows.length === 0) {
        throw new AppError("Sale record not found.", 404);
      }

      const sale = rows[0];

      if (Number(sale.stock_applied) === 1) {
        await restoreStock(
          connection,
          userId,
          sale.stock_id,
          sale.quantity
        );
      }

      await connection.execute(
        "DELETE FROM sales WHERE id = ? AND user_id = ?",
        [saleId, userId]
      );
    });

    return sendSuccess(res, 200, "Sale deleted successfully.");
  } catch (err) {
    return next(err);
  }
}
