
import { query } from "../config/db.js";
import { AppError } from "./appError.js";

export async function getOwnerUserId() {
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();

  if (!ownerEmail) {
    throw new AppError("Owner email is not configured.", 500);
  }

  const rows = await query(
    `SELECT id FROM users
     WHERE LOWER(email) = ? AND role = 'owner'
     LIMIT 1`,
    [ownerEmail]
  );

  if (rows.length === 0) {
    throw new AppError("Configured owner account was not found.", 500);
  }

  return Number(rows[0].id);
}
