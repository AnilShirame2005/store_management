import { Router } from "express";
import {
  getDailySummaryHandler,
  getLowStockHandler,
  getMonthlyPerformanceHandler,
  getRecentTransactionsHandler,
  getSummary,
} from "../controllers/dashboardController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.get("/summary", getSummary);
router.get("/monthly-performance", getMonthlyPerformanceHandler);
router.get("/recent-transactions", getRecentTransactionsHandler);
router.get("/low-stock", getLowStockHandler);
router.get("/daily-summary", getDailySummaryHandler);

export default router;
