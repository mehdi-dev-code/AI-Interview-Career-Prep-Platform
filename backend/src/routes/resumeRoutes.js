import express from "express";
import {
  uploadAndAnalyzeResume,
  getResumeFeedback,
} from "../controllers/resumeController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.post("/upload", protect, upload.single("resume"), uploadAndAnalyzeResume);
router.get("/:id/feedback", protect, getResumeFeedback);

export default router;
