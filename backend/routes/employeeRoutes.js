
import { Router } from "express";
import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
} from "../controllers/employeeController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import {
  validateBody,
  validateIdParam,
} from "../middleware/validateMiddleware.js";
import { validateEmployeePayload } from "../utils/validators.js";

const router = Router();

// Public: View employees
router.get("/", getAllEmployees);
router.get("/:id", validateIdParam("id"), getEmployeeById);

// Owner only: Add, edit and delete employees
router.post(
  "/",
  authenticate,
  validateBody(validateEmployeePayload),
  createEmployee
);

router.put(
  "/:id",
  authenticate,
  validateIdParam("id"),
  validateBody(validateEmployeePayload),
  updateEmployee
);

router.delete(
  "/:id",
  authenticate,
  validateIdParam("id"),
  deleteEmployee
);

export default router;
