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

router.use(authenticate);

router.get("/", getAllStock);
router.get("/:id", validateIdParam("id"), getStockById);
router.post("/", validateBody(validateStockPayload), createStock);
router.put(
  "/:id",
  validateIdParam("id"),
  validateBody(validateStockPayload),
  updateStock
);
router.delete("/:id", validateIdParam("id"), deleteStock);

export default router;
