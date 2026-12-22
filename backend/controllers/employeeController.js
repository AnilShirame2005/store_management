
import { query } from "../config/db.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { mapEmployeeRow } from "../utils/formatters.js";
import { getOwnerUserId } from "../utils/ownerHelper.js";

// Public: Get all employees
export async function getAllEmployees(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { search, role } = req.query;

    let sql = `SELECT id, name, mobile, role, salary, joining_date, created_at, updated_at
               FROM employees
               WHERE user_id = ?`;

    const params = [userId];

    if (role && role !== "all" && String(role).trim()) {
      sql += " AND role = ?";
      params.push(String(role).trim());
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      sql +=
        " AND (LOWER(name) LIKE LOWER(?) OR mobile LIKE ? OR LOWER(role) LIKE LOWER(?))";
      params.push(term, term, term);
    }

    sql += " ORDER BY id DESC";

    const rows = await query(sql, params);

    return sendSuccess(
      res,
      200,
      "Employees fetched successfully.",
      rows.map(mapEmployeeRow)
    );
  } catch (err) {
    return next(err);
  }
}

// Public: Get employee by ID
export async function getEmployeeById(req, res, next) {
  try {
    const userId = await getOwnerUserId();

    const rows = await query(
      `SELECT id, name, mobile, role, salary, joining_date, created_at, updated_at
       FROM employees
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [req.recordId, userId]
    );

    if (rows.length === 0) {
      throw new AppError("Employee not found.", 404);
    }

    return sendSuccess(
      res,
      200,
      "Employee fetched successfully.",
      mapEmployeeRow(rows[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Create employee
export async function createEmployee(req, res, next) {
  try {
    const userId = req.user.id;
    const { name, mobile, role, salary, joiningDate } = req.validatedBody;

    const duplicate = await query(
      "SELECT id FROM employees WHERE user_id = ? AND mobile = ? LIMIT 1",
      [userId, mobile]
    );

    if (duplicate.length > 0) {
      throw new AppError(
        "Another employee with this mobile number already exists.",
        409
      );
    }

    const result = await query(
      `INSERT INTO employees (user_id, name, mobile, role, salary, joining_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, name, mobile, role, salary, joiningDate]
    );

    const created = await query(
      `SELECT id, name, mobile, role, salary, joining_date, created_at, updated_at
       FROM employees WHERE id = ? AND user_id = ? LIMIT 1`,
      [result.insertId, userId]
    );

    return sendSuccess(
      res,
      201,
      "Employee created successfully.",
      mapEmployeeRow(created[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Update employee
export async function updateEmployee(req, res, next) {
  try {
    const userId = req.user.id;
    const employeeId = req.recordId;
    const { name, mobile, role, salary, joiningDate } = req.validatedBody;

    const existing = await query(
      "SELECT id FROM employees WHERE id = ? AND user_id = ? LIMIT 1",
      [employeeId, userId]
    );

    if (existing.length === 0) {
      throw new AppError("Employee not found.", 404);
    }

    const duplicate = await query(
      "SELECT id FROM employees WHERE user_id = ? AND mobile = ? AND id != ? LIMIT 1",
      [userId, mobile, employeeId]
    );

    if (duplicate.length > 0) {
      throw new AppError(
        "Another employee with this mobile number already exists.",
        409
      );
    }

    await query(
      `UPDATE employees
       SET name = ?, mobile = ?, role = ?, salary = ?, joining_date = ?
       WHERE id = ? AND user_id = ?`,
      [name, mobile, role, salary, joiningDate, employeeId, userId]
    );

    const updated = await query(
      `SELECT id, name, mobile, role, salary, joining_date, created_at, updated_at
       FROM employees WHERE id = ? AND user_id = ? LIMIT 1`,
      [employeeId, userId]
    );

    return sendSuccess(
      res,
      200,
      "Employee updated successfully.",
      mapEmployeeRow(updated[0])
    );
  } catch (err) {
    return next(err);
  }
}

// Owner only: Delete employee
export async function deleteEmployee(req, res, next) {
  try {
    const result = await query(
      "DELETE FROM employees WHERE id = ? AND user_id = ?",
      [req.recordId, req.user.id]
    );

    if (result.affectedRows === 0) {
      throw new AppError("Employee not found.", 404);
    }

    return sendSuccess(res, 200, "Employee deleted successfully.");
  } catch (err) {
    return next(err);
  }
}
