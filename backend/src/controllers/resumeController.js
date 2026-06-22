import Resume from "../models/Resume.js";
import { extractTextFromPDF } from "../services/pdfService.js";
import { analyzeResume } from "../services/geminiService.js";

export const uploadAndAnalyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No resume file uploaded" });
    }
    const { targetRole } = req.body;
    if (!targetRole) {
      return res.status(400).json({ message: "Target role is required" });
    }

    const rawText = await extractTextFromPDF(req.file.buffer);
    if (!rawText || rawText.trim().length < 30) {
      return res
        .status(400)
        .json({ message: "Could not extract readable text from PDF" });
    }

    const feedback = await analyzeResume(rawText, targetRole);

    const resume = await Resume.create({
      user: req.user._id,
      targetRole,
      rawText,
      feedback,
    });

    res.status(201).json({ resumeId: resume._id, feedback });
  } catch (err) {
    console.error("Resume analysis error:", err);
    res.status(500).json({ message: "Failed to analyze resume" });
  }
};

export const getResumeFeedback = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!resume) return res.status(404).json({ message: "Resume not found" });
    res.json({ feedback: resume.feedback });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
