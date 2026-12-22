
import {
  getDailySummary,
  getDashboardSummary,
  getLowStockItems,
  getMonthlyPerformance,
  getRecentTransactions,
} from "../services/calculationService.js";

import { sendSuccess } from "../utils/apiResponse.js";
import { getOwnerUserId } from "../utils/ownerHelper.js";

export async function getSummary(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { month, startDate, endDate } = req.query;

    const summary = await getDashboardSummary(userId, {
      month,
      startDate,
      endDate,
    });

    return sendSuccess(
      res,
      200,
      "Dashboard summary fetched successfully.",
      summary
    );
  } catch (err) {
    return next(err);
  }
}

export async function getMonthlyPerformanceHandler(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { year } = req.query;

    const series = await getMonthlyPerformance(userId, { year });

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
    const userId = await getOwnerUserId();
    const { limit } = req.query;

    const transactions = await getRecentTransactions(userId, limit);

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
    const userId = await getOwnerUserId();
    const items = await getLowStockItems(userId);

    return sendSuccess(
      res,
      200,
      "Low stock items fetched successfully.",
      {
        count: items.length,
        items,
      }
    );
  } catch (err) {
    return next(err);
  }
}

export async function getDailySummaryHandler(req, res, next) {
  try {
    const userId = await getOwnerUserId();
    const { month, startDate, endDate } = req.query;

    const rows = await getDailySummary(userId, {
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
