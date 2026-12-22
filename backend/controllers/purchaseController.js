
import { query, withTransaction } from "../config/db.js";
import { buildDateFilterClause } from "../services/calculationService.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { mapPurchaseRow } from "../utils/formatters.js";
import { getOwnerUserId } from "../utils/ownerHelper.js";

const PURCHASE_COLUMNS = `
  id, supplier, material, quantity, amount,
  purchase_date, created_at, updated_at
`;

// Add purchased quantity to stock
async function addQuantityToStock(connection, userId, material, quantity) {
  const [rows] = await connection.execute(
    `SELECT id FROM stock
     WHERE user_id = ? AND LOWER(name) = LOWER(?)
     LIMIT 1 FOR UPDATE`,
    [userId, material]
  );

  if (rows.length > 0) {
    await connection.execute(
      `UPDATE stock
       SET quantity = quantity + ?
       WHERE id = ? AND user_id = ?`,
      [quantity, rows[0].id, userId]
    );
  } else {
    await connection.execute(
      `INSERT INTO stock (user_id, name, quantity, min_stock)
       VALUES (?, ?, ?, 0)`,
      [userId, material, quantity]
    );
  }
}

// Subtract purchased quantity from stock
async function subtractQuantityFromStock(
  connection,
  userId,
  material,
  quantity
) {
  const [rows] = await connection.execute(
    `SELECT id, quantity FROM stock
     WHERE user_id = ? AND LOWER(name) = LOWER(?)
     LIMIT 1 FOR UPDATE`,
    [userId, material]
  );

  if (rows.length === 0) {
    throw new AppError(
      `Stock item "${material}" was not found. Purchase cannot be updated or deleted.`,
      409
    );
  }

  const currentQuantity = Number(rows[0].quantity);

  if (currentQuantity < Number(quantity)) {
    throw new AppError(
      `Cannot remove this purchase. Available stock for "${material}" is insufficient.`,
      409
    );
  }

  await connection.execute(
    `UPDATE stock
     SET quantity = quantity - ?
     WHERE id = ? AND user_id = ?`,
    [quantity, rows[0].id, userId]
  );
}

// Public: Get all purchases
export async function getAllPurchases(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { search, month, startDate, endDate } = req.query;

    const dateFilter = buildDateFilterClause("purchase_date", {
      month,
      startDate,
      endDate,
    });

    let sql = `SELECT ${PURCHASE_COLUMNS}
               FROM purchases
               WHERE user_id = ?${dateFilter.sql}`;

    const params = [userId, ...dateFilter.params];

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;

      sql += ` AND (
        LOWER(supplier) LIKE LOWER(?)
        OR LOWER(material) LIKE LOWER(?)
        OR DATE_FORMAT(purchase_date, '%Y-%m-%d') LIKE ?
      )`;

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

// Public: Get purchase by ID
export async function getPurchaseById(req, res, next) {
  try {
    const userId = await getOwnerUserId();

    const rows = await query(
      `SELECT ${PURCHASE_COLUMNS}
       FROM purchases
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [req.recordId, userId]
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

// Owner only: Create purchase
export async function createPurchase(req, res, next) {
  try {
    const userId = req.user.id;
    const { supplier, material, quantity, amount, date } = req.validatedBody;

    const created = await withTransaction(async (connection) => {
      const [result] = await connection.execute(
        `INSERT INTO purchases
         (user_id, supplier, material, quantity, amount, purchase_date, stock_applied)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [userId, supplier, material, quantity, amount, date]
      );

      await addQuantityToStock(connection, userId, material, quantity);

      const [rows] = await connection.execute(
        `SELECT ${PURCHASE_COLUMNS}
         FROM purchases
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [result.insertId, userId]
      );

      return rows[0];
    });

    return sendSuccess(
      res,
      201,
      "Purchase created successfully.",
      mapPurchaseRow(created)
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Update purchase
export async function updatePurchase(req, res, next) {
  try {
    const userId = req.user.id;
    const purchaseId = req.recordId;
    const { supplier, material, quantity, amount, date } = req.validatedBody;

    const updated = await withTransaction(async (connection) => {
      const [existingRows] = await connection.execute(
        `SELECT id, material, quantity, stock_applied
         FROM purchases
         WHERE id = ? AND user_id = ?
         LIMIT 1 FOR UPDATE`,
        [purchaseId, userId]
      );

      if (existingRows.length === 0) {
        throw new AppError("Purchase record not found.", 404);
      }

      const oldPurchase = existingRows[0];
      const stockWasApplied = Number(oldPurchase.stock_applied) === 1;

      if (stockWasApplied) {
        await subtractQuantityFromStock(
          connection,
          userId,
          oldPurchase.material,
          oldPurchase.quantity
        );

        await addQuantityToStock(
          connection,
          userId,
          material,
          quantity
        );
      }

      await connection.execute(
        `UPDATE purchases
         SET supplier = ?, material = ?, quantity = ?,
             amount = ?, purchase_date = ?
         WHERE id = ? AND user_id = ?`,
        [supplier, material, quantity, amount, date, purchaseId, userId]
      );

      const [rows] = await connection.execute(
        `SELECT ${PURCHASE_COLUMNS}
         FROM purchases
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [purchaseId, userId]
      );

      return rows[0];
    });

    return sendSuccess(
      res,
      200,
      "Purchase updated successfully.",
      mapPurchaseRow(updated)
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Delete purchase

export async function deletePurchase(req, res, next) {
  try {
    const userId = req.user.id;
    const purchaseId = req.recordId;

    await withTransaction(async (connection) => {
      const [rows] = await connection.execute(
        `SELECT material, quantity, stock_applied
         FROM purchases
         WHERE id = ? AND user_id = ?
         LIMIT 1 FOR UPDATE`,
        [purchaseId, userId]
      );

      if (rows.length === 0) {
        throw new AppError("Purchase record not found.", 404);
      }

      const purchase = rows[0];

      if (Number(purchase.stock_applied) === 1) {
        await subtractQuantityFromStock(
          connection,
          userId,
          purchase.material,
          purchase.quantity
        );
      }

      await connection.execute(
        "DELETE FROM purchases WHERE id = ? AND user_id = ?",
        [purchaseId, userId]
      );
    });

    return sendSuccess(
      res,
      200,
      "Purchase deleted successfully."
    );
  } catch (err) {
    return next(err);
  }
}

