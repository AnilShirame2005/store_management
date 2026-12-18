import { Router } from "express";
import { getMe, login } from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { validateBody } from "../middleware/validateMiddleware.js";
import { validateLoginPayload } from "../utils/validators.js";

const router = Router();

router.post("/login", validateBody(validateLoginPayload), login);
router.get("/me", authenticate, getMe);

export default router;
