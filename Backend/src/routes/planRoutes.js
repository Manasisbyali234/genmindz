// routes/planRoutes.js
import express from "express";
import { extendTrial, getPlanHistory } from "../controllers/planController.js";
import { superAdminMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Extend trial (POST) - Super Admin only
router.post("/extend-trial", superAdminMiddleware, extendTrial);

// Get plan history (GET) - Super Admin only
router.get("/history/:adminId",  getPlanHistory);

export default router;
