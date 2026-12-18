import { Router } from "express";
import { importDataHandler } from "../controllers/migrationController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticate);

router.post("/import", importDataHandler);

export default router;
