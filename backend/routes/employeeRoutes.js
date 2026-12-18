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

router.use(authenticate);

router.get("/", getAllEmployees);
router.get("/:id", validateIdParam("id"), getEmployeeById);
router.post("/", validateBody(validateEmployeePayload), createEmployee);
router.put(
  "/:id",
  validateIdParam("id"),
  validateBody(validateEmployeePayload),
  updateEmployee
);
router.delete("/:id", validateIdParam("id"), deleteEmployee);

export default router;
