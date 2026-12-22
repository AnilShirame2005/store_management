
import { Router } from "express";
import {
  createSale,
  deleteSale,
  getAllSales,
  getSaleById,
  updateSale,
} from "../controllers/salesController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import {
  validateBody,
  validateIdParam,
} from "../middleware/validateMiddleware.js";
import { validateSalePayload } from "../utils/validators.js";

const router = Router();

// Public: View sales
router.get("/", getAllSales);
router.get("/:id", validateIdParam("id"), getSaleById);

// Owner only: Add, edit and delete sales
router.post(
  "/",
  authenticate,
  validateBody(validateSalePayload),
  createSale
);

router.put(
  "/:id",
  authenticate,
  validateIdParam("id"),
  validateBody(validateSalePayload),
  updateSale
);

router.delete(
  "/:id",
  authenticate,
  validateIdParam("id"),
  deleteSale
);

export default router;
