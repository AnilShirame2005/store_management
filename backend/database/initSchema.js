import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import { getDbConfig } from "../config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initSchema() {
  const dbName = process.env.DB_NAME?.trim() || "lonkar_masale";
  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error("DB_NAME must contain only alphanumeric characters and underscores.");
  }

  const schemaPath = path.join(__dirname, "schema.sql");
  const rawSql = fs.readFileSync(schemaPath, "utf8");

  const strippedSql = rawSql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .replaceAll("lonkar_masale", dbName);

  const statements = strippedSql
    .split(";")
    .map((stmt) => stmt.trim())
    .filter(Boolean);

  const connection = await mysql.createConnection(
    getDbConfig({ includeDatabase: false })
  );

  try {
    for (const stmt of statements) {
      if (stmt.toUpperCase().startsWith("USE ")) {
        await connection.query(`USE \`${dbName}\``);
      } else {
        await connection.query(stmt);
      }
    }
    console.log(`Schema initialized successfully in database "${dbName}".`);
  } finally {
    await connection.end();
  }
}

initSchema().catch((err) => {
  console.error("Failed to initialize database schema:", err.message);
  process.exit(1);
});
