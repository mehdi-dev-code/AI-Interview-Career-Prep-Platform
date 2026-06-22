import express from "express";
import {
  getSessionHistory,
  getSessionById,
} from "../controllers/interviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/history", protect, getSessionHistory);
router.get("/:id", protect, getSessionById);

export default router;
