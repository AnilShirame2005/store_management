
import { Router } from "express";
import {
  createStock,
  deleteStock,
  getAllStock,
  getStockById,
  updateStock,
} from "../controllers/stockController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import {
  validateBody,
  validateIdParam,
} from "../middleware/validateMiddleware.js";
import { validateStockPayload } from "../utils/validators.js";

const router = Router();

// Public: View stock
router.get("/", getAllStock);
router.get("/:id", validateIdParam("id"), getStockById);

// Owner only: Modify stock
router.post(
  "/",
  authenticate,
  validateBody(validateStockPayload),
  createStock
);

router.put(
  "/:id",
  authenticate,
  validateIdParam("id"),
  validateBody(validateStockPayload),
  updateStock
);

router.delete(
  "/:id",
  authenticate,
  validateIdParam("id"),
  deleteStock
);

export default router;
