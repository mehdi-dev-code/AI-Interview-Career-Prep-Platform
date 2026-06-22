import { useState } from "react";
import Navbar from "../components/Navbar";
import { uploadResume } from "../api/interview";

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError("Please select a PDF resume.");
    setError("");
    setLoading(true);
    setFeedback(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("targetRole", targetRole);

    try {
      const { data } = await uploadResume(formData);
      setFeedback(data.feedback);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to analyze resume");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Resume Feedback
        </h1>
        <p className="text-gray-500 mb-6">
          Upload your resume (PDF) and get instant AI feedback.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Target Role
            </label>
            <input
              type="text"
              placeholder="e.g. Junior MERN Stack Developer"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              required
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Resume (PDF)
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files[0])}
              required
              className="w-full text-sm border border-gray-200 rounded-lg px-4 py-2.5"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-primary-600 hover:bg-primary-700 text-white font-medium px-5 py-2.5 rounded-lg text-sm disabled:opacity-60"
          >
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </form>

        {feedback && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">AI Feedback</h2>
              <span className="text-primary-600 font-bold text-lg">
                {feedback.overallScore}/100
              </span>
            </div>

            <FeedbackSection title="Strengths" items={feedback.strengths} />
            <FeedbackSection
              title="Areas to Improve"
              items={feedback.improvements}
            />
            <FeedbackSection
              title="Missing Keywords"
              items={feedback.missingKeywords}
            />

            {feedback.summary && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-1">
                  Summary
                </h3>
                <p className="text-sm text-gray-600">{feedback.summary}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FeedbackSection({ title, items }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-2">{title}</h3>
      <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
