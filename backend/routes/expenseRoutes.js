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

router.use(authenticate);

router.get("/", getAllExpenses);
router.get("/:id", validateIdParam("id"), getExpenseById);
router.post("/", validateBody(validateExpensePayload), createExpense);
router.put(
  "/:id",
  validateIdParam("id"),
  validateBody(validateExpensePayload),
  updateExpense
);
router.delete("/:id", validateIdParam("id"), deleteExpense);

export default router;
