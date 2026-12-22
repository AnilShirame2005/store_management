
import { Router } from "express";
import {
  createWastage,
  deleteWastage,
  getAllWastages,
  getWastageById,
  updateWastage,
} from "../controllers/wastageController.js";

import { authenticate } from "../middleware/authMiddleware.js";
import {
  validateBody,
  validateIdParam,
} from "../middleware/validateMiddleware.js";

import { validateWastagePayload } from "../utils/validators.js";

const router = Router();

// Public: View wastage records
router.get("/", getAllWastages);
router.get("/:id", validateIdParam("id"), getWastageById);

// Owner only: Add, edit and delete wastage
router.post(
  "/",
  authenticate,
  validateBody(validateWastagePayload),
  createWastage
);

router.put(
  "/:id",
  authenticate,
  validateIdParam("id"),
  validateBody(validateWastagePayload),
  updateWastage
);

router.delete(
  "/:id",
  authenticate,
  validateIdParam("id"),
  deleteWastage
);

export default router;
