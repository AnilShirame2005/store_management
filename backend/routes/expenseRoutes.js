
import { Router } from "express";
import {
  createExpense,
  deleteExpense,
  getAllExpenses,
  getExpenseById,
  updateExpense,
} from "../controllers/expenseController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import {
  validateBody,
  validateIdParam,
} from "../middleware/validateMiddleware.js";
import { validateExpensePayload } from "../utils/validators.js";

const router = Router();

// Public: View expenses
router.get("/", getAllExpenses);
router.get("/:id", validateIdParam("id"), getExpenseById);

// Owner only: Add, edit and delete expenses
router.post(
  "/",
  authenticate,
  validateBody(validateExpensePayload),
  createExpense
);

router.put(
  "/:id",
  authenticate,
  validateIdParam("id"),
  validateBody(validateExpensePayload),
  updateExpense
);

router.delete(
  "/:id",
  authenticate,
  validateIdParam("id"),
  deleteExpense
);

export default router;
