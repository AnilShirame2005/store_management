
import { query, withTransaction } from "../config/db.js";
import { buildDateFilterClause } from "../services/calculationService.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { getOwnerUserId } from "../utils/ownerHelper.js";

function mapWastageRow(row) {
  return {
    id: Number(row.id),
    stockId: Number(row.stock_id),
    material: row.material,
    quantity: Number(row.quantity),
    date: String(row.wastage_date).slice(0, 10),
    createdAt: row.created_at,
  };
}

const WASTAGE_COLUMNS = `
  id, stock_id, material, quantity,
  wastage_date, created_at, stock_applied
`;

async function getStock(connection, userId, stockId) {
  const [rows] = await connection.execute(
    `SELECT id, name, quantity
     FROM stock
     WHERE id = ? AND user_id = ?
     LIMIT 1
     FOR UPDATE`,
    [stockId, userId]
  );

  if (rows.length === 0) {
    throw new AppError("Stock item not found.", 404);
  }

  return rows[0];
}

async function deductStock(connection, userId, stockId, quantity) {
  const stock = await getStock(connection, userId, stockId);

  if (Number(stock.quantity) < Number(quantity)) {
    throw new AppError(
      `Insufficient stock for "${stock.name}".`,
      409
    );
  }

  await connection.execute(
    `UPDATE stock
     SET quantity = quantity - ?
     WHERE id = ? AND user_id = ?`,
    [quantity, stockId, userId]
  );

  return stock.name;
}

async function restoreStock(connection, userId, stockId, quantity) {
  const stock = await getStock(connection, userId, stockId);

  await connection.execute(
    `UPDATE stock
     SET quantity = quantity + ?
     WHERE id = ? AND user_id = ?`,
    [quantity, stockId, userId]
  );

  return stock.name;
}

// Public: Get all wastages
export async function getAllWastages(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { search, month, startDate, endDate } = req.query;

    const dateFilter = buildDateFilterClause("wastage_date", {
      month,
      startDate,
      endDate,
    });

    let sql = `SELECT ${WASTAGE_COLUMNS}
               FROM wastages
               WHERE user_id = ?${dateFilter.sql}`;

    const params = [userId, ...dateFilter.params];

    if (search && String(search).trim()) {
      sql += " AND LOWER(material) LIKE LOWER(?)";
      params.push(`%${String(search).trim()}%`);
    }

    sql += " ORDER BY wastage_date DESC, id DESC";

    const rows = await query(sql, params);

    return sendSuccess(
      res,
      200,
      "Wastage records fetched successfully.",
      rows.map(mapWastageRow)
    );
  } catch (err) {
    return next(err);
  }
}

// Public: Get wastage by ID
export async function getWastageById(req, res, next) {
  try {
    const userId = await getOwnerUserId();

    const rows = await query(
      `SELECT ${WASTAGE_COLUMNS}
       FROM wastages
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [req.recordId, userId]
    );

    if (rows.length === 0) {
      throw new AppError("Wastage record not found.", 404);
    }

    return sendSuccess(
      res,
      200,
      "Wastage record fetched successfully.",
      mapWastageRow(rows[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Create wastage
export async function createWastage(req, res, next) {
  try {
    const userId = req.user.id;
    const { stockId, quantity, date } = req.validatedBody;

    const created = await withTransaction(async (connection) => {
      const material = await deductStock(
        connection,
        userId,
        stockId,
        quantity
      );

      const [result] = await connection.execute(
        `INSERT INTO wastages (
          user_id, stock_id, material, quantity,
          wastage_date, stock_applied
        ) VALUES (?, ?, ?, ?, ?, 1)`,
        [userId, stockId, material, quantity, date]
      );

      const [rows] = await connection.execute(
        `SELECT ${WASTAGE_COLUMNS}
         FROM wastages
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [result.insertId, userId]
      );

      return rows[0];
    });

    return sendSuccess(
      res,
      201,
      "Wastage saved successfully.",
      mapWastageRow(created)
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Update wastage
export async function updateWastage(req, res, next) {
  try {
    const userId = req.user.id;
    const wastageId = req.recordId;
    const { stockId, quantity, date } = req.validatedBody;

    const updated = await withTransaction(async (connection) => {
      const [existingRows] = await connection.execute(
        `SELECT stock_id, quantity, stock_applied
         FROM wastages
         WHERE id = ? AND user_id = ?
         LIMIT 1
         FOR UPDATE`,
        [wastageId, userId]
      );

      if (existingRows.length === 0) {
        throw new AppError("Wastage record not found.", 404);
      }

      const old = existingRows[0];

      if (Number(old.stock_applied) === 1) {
        await restoreStock(
          connection,
          userId,
          Number(old.stock_id),
          Number(old.quantity)
        );

        const material = await deductStock(
          connection,
          userId,
          stockId,
          quantity
        );

        await connection.execute(
          `UPDATE wastages
           SET stock_id = ?, material = ?, quantity = ?,
               wastage_date = ?
           WHERE id = ? AND user_id = ?`,
          [stockId, material, quantity, date, wastageId, userId]
        );
      } else {
        const stock = await getStock(connection, userId, stockId);

        await connection.execute(
          `UPDATE wastages
           SET stock_id = ?, material = ?, quantity = ?,
               wastage_date = ?, stock_applied = 0
           WHERE id = ? AND user_id = ?`,
          [stockId, stock.name, quantity, date, wastageId, userId]
        );
      }

      const [rows] = await connection.execute(
        `SELECT ${WASTAGE_COLUMNS}
         FROM wastages
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [wastageId, userId]
      );

      return rows[0];
    });

    return sendSuccess(
      res,
      200,
      "Wastage updated successfully.",
      mapWastageRow(updated)
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Delete wastage
export async function deleteWastage(req, res, next) {
  try {
    const userId = req.user.id;
    const wastageId = req.recordId;

    await withTransaction(async (connection) => {
      const [rows] = await connection.execute(
        `SELECT stock_id, quantity, stock_applied
         FROM wastages
         WHERE id = ? AND user_id = ?
         LIMIT 1
         FOR UPDATE`,
        [wastageId, userId]
      );

      if (rows.length === 0) {
        throw new AppError("Wastage record not found.", 404);
      }

      const wastage = rows[0];

      if (Number(wastage.stock_applied) === 1) {
        await restoreStock(
          connection,
          userId,
          Number(wastage.stock_id),
          Number(wastage.quantity)
        );
      }

      await connection.execute(
        "DELETE FROM wastages WHERE id = ? AND user_id = ?",
        [wastageId, userId]
      );
    });

    return sendSuccess(res, 200, "Wastage deleted successfully.");
  } catch (err) {
    return next(err);
  }
}
