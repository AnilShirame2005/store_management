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

router.use(authenticate);

router.get("/", getAllPurchases);
router.get("/:id", validateIdParam("id"), getPurchaseById);
router.post("/", validateBody(validatePurchasePayload), createPurchase);
router.put(
  "/:id",
  validateIdParam("id"),
  validateBody(validatePurchasePayload),
  updatePurchase
);
router.delete("/:id", validateIdParam("id"), deletePurchase);

export default router;
