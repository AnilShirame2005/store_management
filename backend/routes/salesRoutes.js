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

router.use(authenticate);

router.get("/", getAllSales);
router.get("/:id", validateIdParam("id"), getSaleById);
router.post("/", validateBody(validateSalePayload), createSale);
router.put(
  "/:id",
  validateIdParam("id"),
  validateBody(validateSalePayload),
  updateSale
);
router.delete("/:id", validateIdParam("id"), deleteSale);

export default router;
