import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";
import { AppError } from "../utils/appError.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError("JWT_SECRET is not configured on the server.", 500);
    }

    const rows = await query(
      "SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (rows.length === 0) {
      throw new AppError("Invalid email or password.", 401);
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new AppError("Invalid email or password.", 401);
    }

    const token = jwt.sign(
      { sub: Number(user.id), role: user.role },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    return sendSuccess(res, 200, "Login successful.", {
      token,
      user: {
        id: Number(user.id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    return sendSuccess(res, 200, "Owner profile fetched successfully.", req.user);
  } catch (err) {
    return next(err);
  }
}
