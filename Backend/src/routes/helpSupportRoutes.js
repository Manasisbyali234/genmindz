import express from "express";
import {
  getAllHelpTickets,
  submitHelpTicket,
} from "../controllers/helpSupportController.js";
import { adminMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/submit", adminMiddleware, submitHelpTicket);
router.get("/all", getAllHelpTickets);

export default router;
