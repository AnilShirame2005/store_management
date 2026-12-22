
import { Router } from "express";
import {
  createPurchase,
  deletePurchase,
  getAllPurchases,
  getPurchaseById,
  updatePurchase,
} from "../controllers/purchaseController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import {
  validateBody,
  validateIdParam,
} from "../middleware/validateMiddleware.js";
import { validatePurchasePayload } from "../utils/validators.js";

const router = Router();

// Public: View purchases
router.get("/", getAllPurchases);
router.get("/:id", validateIdParam("id"), getPurchaseById);

// Owner only: Add, edit and delete purchases
router.post(
  "/",
  authenticate,
  validateBody(validatePurchasePayload),
  createPurchase
);

router.put(
  "/:id",
  authenticate,
  validateIdParam("id"),
  validateBody(validatePurchasePayload),
  updatePurchase
);

router.delete(
  "/:id",
  authenticate,
  validateIdParam("id"),
  deletePurchase
);

export default router;
