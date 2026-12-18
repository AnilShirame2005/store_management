import "dotenv/config";
import bcrypt from "bcryptjs";
import { closePool, query } from "../config/db.js";

async function seedOwner() {
  const name = (process.env.OWNER_NAME || "Owner").trim();
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "OWNER_EMAIL and OWNER_PASSWORD must be set in environment variables to create the initial owner account."
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("OWNER_EMAIL must be a valid email address.");
  }

  if (password.length < 8) {
    throw new Error("OWNER_PASSWORD must be at least 8 characters long.");
  }

  const existing = await query(
    "SELECT id, email FROM users WHERE email = ? LIMIT 1",
    [email]
  );

  if (existing.length > 0) {
    console.log(`Owner account already exists for ${email} (id: ${existing[0].id}). No changes made.`);
    return;
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const result = await query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'owner')",
    [name, email, passwordHash]
  );

  console.log(`Initial owner account created for ${email} (id: ${result.insertId}).`);
}

seedOwner()
  .catch((err) => {
    console.error("Owner seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
