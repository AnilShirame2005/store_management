import {
  getDailySummary,
  getDashboardSummary,
  getLowStockItems,
  getMonthlyPerformance,
  getRecentTransactions,
} from "../services/calculationService.js";
import { sendSuccess } from "../utils/apiResponse.js";

export async function getSummary(req, res, next) {
  try {
    const { month, startDate, endDate } = req.query;
    const summary = await getDashboardSummary(req.user.id, {
      month,
      startDate,
      endDate,
    });
    return sendSuccess(res, 200, "Dashboard summary fetched successfully.", summary);
  } catch (err) {
    return next(err);
  }
}

export async function getMonthlyPerformanceHandler(req, res, next) {
  try {
    const { year } = req.query;
    const series = await getMonthlyPerformance(req.user.id, { year });
    return sendSuccess(
      res,
      200,
      "Monthly performance fetched successfully.",
      series
    );
  } catch (err) {
    return next(err);
  }
}

export async function getRecentTransactionsHandler(req, res, next) {
  try {
    const { limit } = req.query;
    const transactions = await getRecentTransactions(req.user.id, limit);
    return sendSuccess(
      res,
      200,
      "Recent transactions fetched successfully.",
      transactions
    );
  } catch (err) {
    return next(err);
  }
}

export async function getLowStockHandler(req, res, next) {
  try {
    const items = await getLowStockItems(req.user.id);
    return sendSuccess(res, 200, "Low stock items fetched successfully.", {
      count: items.length,
      items,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDailySummaryHandler(req, res, next) {
  try {
    const { month, startDate, endDate } = req.query;
    const rows = await getDailySummary(req.user.id, {
      month,
      startDate,
      endDate,
    });
    return sendSuccess(
      res,
      200,
      "Daily transaction summary fetched successfully.",
      rows
    );
  } catch (err) {
    return next(err);
  }
}
