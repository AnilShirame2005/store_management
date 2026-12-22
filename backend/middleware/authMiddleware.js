
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { AppError } from "../utils/appError.js";

export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return next(
        new AppError("Authentication required.", 401)
      );
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
      return next(
        new AppError("Authentication token is missing.", 401)
      );
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return next(
        new AppError("Server authentication is not configured.", 500)
      );
    }

    const decoded = jwt.verify(token, secret);

    const rows = await query(
      `SELECT id, name, email, role, created_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [decoded.sub]
    );

    if (rows.length === 0) {
      return next(
        new AppError("User account no longer exists.", 401)
      );
    }

    const user = rows[0];

    // Verify configured Owner Email
    const ownerEmail = process.env.OWNER_EMAIL
      ?.trim()
      .toLowerCase();

    if (!ownerEmail) {
      return next(
        new AppError("Owner email is not configured.", 500)
      );
    }

    // Only the configured Owner can access protected routes
    if (
      user.role !== "owner" ||
      user.email?.trim().toLowerCase() !== ownerEmail
    ) {
      return next(
        new AppError("Access forbidden. Owner only.", 403)
      );
    }

    req.user = {
      id: Number(user.id),
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.created_at,
    };

    return next();

  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(
        new AppError("Session expired. Please log in again.", 401)
      );
    }

    if (err.name === "JsonWebTokenError") {
      return next(
        new AppError("Invalid authentication token.", 401)
      );
    }

    return next(err);
  }
}
