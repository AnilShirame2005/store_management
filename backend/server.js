
import "dotenv/config";
import { pathToFileURL } from "node:url";
import express from "express";
import cors from "cors";

import { closePool, testConnection } from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import stockRoutes from "./routes/stockRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import salesRoutes from "./routes/salesRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import migrationRoutes from "./routes/migrationRoutes.js";
import wastageRoutes from "./routes/wastageRoutes.js";

import {
  errorHandler,
  notFoundHandler,
} from "./middleware/errorMiddleware.js";

import {
  sendError,
  sendSuccess,
} from "./utils/apiResponse.js";

function buildCorsOptions() {
  const rawOrigins =
    process.env.CLIENT_URL || "http://localhost:5173";

  const allowedOrigins = rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error("CORS policy: origin not allowed.")
      );
    },
    credentials: true,
  };
}

export function createApp() {
  const app = express();

  app.disable("x-powered-by");

  app.use(cors(buildCorsOptions()));

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", async (_req, res) => {
    try {
      const dbStatus = await testConnection();

      return sendSuccess(
        res,
        200,
        "Server is healthy.",
        {
          status: "ok",
          database: dbStatus.connected
            ? "connected"
            : "disconnected",
          dbName: dbStatus.database,
          timestamp: new Date().toISOString(),
        }
      );
    } catch {
      return sendError(
        res,
        503,
        "Database connection unavailable."
      );
    }
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/stock", stockRoutes);
  app.use("/api/purchases", purchaseRoutes);
  app.use("/api/sales", salesRoutes);
  app.use("/api/employees", employeeRoutes);
  app.use("/api/expenses", expenseRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/migration", migrationRoutes);

  // Wastage Management API
  app.use("/api/wastages", wastageRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error(
      "Startup failed: JWT_SECRET is not set in backend/.env."
    );
    process.exit(1);
  }

  let dbInfo;

  try {
    dbInfo = await testConnection();

    console.log(
      `Connected to TiDB database "${dbInfo.database}".`
    );
  } catch (err) {
    console.error(
      "Startup failed: Unable to connect to TiDB:",
      err.message
    );

    await closePool();
    process.exit(1);
  }

  const port = Number(process.env.PORT || 5000);

  const app = createApp();

  const server = app.listen(port, () => {
    console.log(
      `Lonkar Masale backend running on http://localhost:${port}`
    );
  });

  const shutdown = async (signal) => {
    console.log(
      `\nReceived ${signal}. Shutting down gracefully...`
    );

    server.close(async () => {
      try {
        await closePool();

        console.log("Database pool closed.");

        process.exit(0);
      } catch (err) {
        console.error(
          "Error closing database pool:",
          err.message
        );

        process.exit(1);
      }
    });

    setTimeout(() => {
      console.error("Forced shutdown after timeout.");
      process.exit(1);
    }, 10000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

const isDirectExecution =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  startServer();
}
