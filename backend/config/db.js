import "dotenv/config";
import fs from "node:fs";
import mysql from "mysql2/promise";

function buildSslOptions() {
  const sslEnabled = String(process.env.DB_SSL ?? "true").toLowerCase() !== "false";
  if (!sslEnabled) return undefined;

  const sslOptions = {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  };

  const caPath = process.env.DB_CA_PATH?.trim();
  if (caPath) {
    if (!fs.existsSync(caPath)) {
      throw new Error(`Configured DB_CA_PATH does not exist: ${caPath}`);
    }
    sslOptions.ca = fs.readFileSync(caPath, "utf8");
  }

  return sslOptions;
}

export function getDbConfig({ includeDatabase = true } = {}) {
  const host = process.env.DB_HOST?.trim();
  const port = Number(process.env.DB_PORT || 4000);
  const user = process.env.DB_USER?.trim();
  const password = process.env.DB_PASSWORD ?? "";
  const database = process.env.DB_NAME?.trim() || "lonkar_masale";

  if (!host || !user) {
    throw new Error(
      "Missing required database configuration (DB_HOST, DB_USER). Check backend/.env."
    );
  }

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("Invalid DB_PORT configuration.");
  }

  return {
    host,
    port,
    user,
    password,
    ...(includeDatabase ? { database } : {}),
    ssl: buildSslOptions(),
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    dateStrings: ["DATE"],
    decimalNumbers: true,
    timezone: "Z",
  };
}

let poolInstance = null;

export function getPool() {
  if (!poolInstance) {
    poolInstance = mysql.createPool(getDbConfig({ includeDatabase: true }));
  }
  return poolInstance;
}

export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

export async function withTransaction(callback) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try {
      await connection.rollback();
    } catch {
      // Ignore rollback errors if connection already closed
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function testConnection() {
  const connection = await getPool().getConnection();
  try {
    await connection.ping();
    const [rows] = await connection.execute("SELECT DATABASE() AS dbName");
    return {
      connected: true,
      database: rows?.[0]?.dbName || process.env.DB_NAME || "lonkar_masale",
    };
  } finally {
    connection.release();
  }
}

export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}
