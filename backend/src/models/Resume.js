import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    targetRole: { type: String, required: true },
    rawText: { type: String },
    feedback: {
      overallScore: Number,
      strengths: [String],
      improvements: [String],
      missingKeywords: [String],
      summary: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Resume", resumeSchema);
