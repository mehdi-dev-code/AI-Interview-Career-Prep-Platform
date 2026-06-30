import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-flash-latest";

const getModel = () => genAI.getGenerativeModel({ model: MODEL_NAME });

// Strips markdown code fences if Gemini wraps JSON in ```json ... ```
const cleanJson = (text) =>
  text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

const safeParse = (text, fallback) => {
  try {
    return JSON.parse(cleanJson(text));
  } catch (err) {
    console.error("Failed to parse Gemini JSON:", err.message);
    return fallback;
  }
};

/**
 * Analyze resume text against a target role and return structured feedback.
 */
export const analyzeResume = async (resumeText, targetRole) => {
  const model = getModel();
  const prompt = `You are an expert technical recruiter and career coach.
Analyze the following resume for a candidate targeting the role: "${targetRole}".

Resume content:
"""
${resumeText.slice(0, 12000)}
"""

Respond ONLY with valid JSON (no markdown, no preamble) in this exact shape:
{
  "overallScore": <number 0-100>,
  "strengths": [<3-5 short strings>],
  "improvements": [<3-5 short strings>],
  "missingKeywords": [<3-8 short strings, relevant skills/keywords missing for this role>],
  "summary": "<2-3 sentence overall summary>"
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return safeParse(text, {
    overallScore: 0,
    strengths: [],
    improvements: ["Could not analyze resume. Please try again."],
    missingKeywords: [],
    summary: "Analysis failed.",
  });
};

/**
 * Generate the first interview question for a given domain/role.
 */
export const generateFirstQuestion = async (domain, role) => {
  const model = getModel();
  const prompt = `You are a friendly but rigorous technical interviewer conducting a mock interview.
Domain: "${domain}"
Target Role: "${role}"

Ask ONE clear, relevant opening interview question for this role. It should be a question a real interviewer would ask early on (could be behavioral or a warm-up technical question).
Respond ONLY with the question text, no preamble, no quotes, no JSON.`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

/**
 * Given conversation history, generate the next question based on the candidate's last answer.
 */
export const generateNextQuestion = async (domain, role, qaLog) => {
  const model = getModel();
  const history = qaLog
    .map(
      (qa, i) =>
        `Q${i + 1}: ${qa.question}\nCandidate's Answer: ${qa.answer || "(no answer)"}`
    )
    .join("\n\n");

  const prompt = `You are a friendly but rigorous technical interviewer conducting a mock interview.
Domain: "${domain}"
Target Role: "${role}"

Conversation so far:
${history}

Based on the candidate's last answer, ask the NEXT interview question. It can probe deeper into their last answer or move to a new relevant topic (mix of behavioral and technical). Keep progressing logically. Do not repeat previous questions.
Respond ONLY with the next question text, no preamble, no quotes, no JSON.`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

/**
 * Evaluate the full interview transcript and produce final scoring + feedback.
 */
export const evaluateInterview = async (domain, role, qaLog) => {
  const model = getModel();
  const transcript = qaLog
    .map(
      (qa, i) =>
        `Q${i + 1}: ${qa.question}\nA${i + 1}: ${qa.answer || "(no answer)"}`
    )
    .join("\n\n");

  const prompt = `You are an expert technical interviewer evaluating a completed mock interview.
Domain: "${domain}"
Target Role: "${role}"

Full transcript:
"""
${transcript}
"""

Evaluate the candidate's overall performance. Respond ONLY with valid JSON (no markdown, no preamble) in this exact shape:
{
  "score": <number 0-100>,
  "strengths": [<3-5 short strings>],
  "improvements": [<3-5 short strings>],
  "summary": "<3-4 sentence overall performance summary>"
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return safeParse(text, {
    score: 0,
    strengths: [],
    improvements: ["Could not evaluate interview. Please try again."],
    summary: "Evaluation failed.",
  });
};
