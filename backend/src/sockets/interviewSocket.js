import InterviewSession from "../models/InterviewSession.js";
import {
  generateFirstQuestion,
  generateNextQuestion,
  evaluateInterview,
} from "../services/geminiService.js";
import { socketAuth } from "./socketAuth.js";

const MAX_QUESTIONS = 6;

export const registerInterviewSocket = (io) => {
  io.use(socketAuth);

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id} (user: ${socket.user._id})`);

    socket.on("interview:start", async ({ domain, role }, callback) => {
      try {
        if (!domain || !role) {
          return socket.emit("interview:error", {
            message: "Domain and role are required",
          });
        }

        const firstQuestion = await generateFirstQuestion(domain, role);

        const session = await InterviewSession.create({
          user: socket.user._id,
          domain,
          role,
          qaLog: [{ question: firstQuestion, answer: "" }],
          status: "in_progress",
        });

        if (typeof callback === "function") {
          callback({ sessionId: session._id, firstQuestion });
        }
      } catch (err) {
        console.error("interview:start error:", err);
        socket.emit("interview:error", {
          message: "Failed to start interview session",
        });
      }
    });

    socket.on("interview:answer", async ({ sessionId, answer }) => {
      try {
        const session = await InterviewSession.findOne({
          _id: sessionId,
          user: socket.user._id,
        });
        if (!session) {
          return socket.emit("interview:error", { message: "Session not found" });
        }
        if (session.status === "completed") {
          return socket.emit("interview:error", { message: "Session already completed" });
        }

        // Record the answer to the most recent question
        const lastQA = session.qaLog[session.qaLog.length - 1];
        lastQA.answer = answer;

        // Auto-complete after MAX_QUESTIONS
        if (session.qaLog.length >= MAX_QUESTIONS) {
          await session.save();
          return finalizeSession(socket, session);
        }

        const nextQuestion = await generateNextQuestion(
          session.domain,
          session.role,
          session.qaLog
        );

        session.qaLog.push({ question: nextQuestion, answer: "" });
        await session.save();

        socket.emit("interview:question", { question: nextQuestion });
      } catch (err) {
        console.error("interview:answer error:", err);
        socket.emit("interview:error", {
          message: "Failed to process your answer",
        });
      }
    });

    socket.on("interview:end", async ({ sessionId }) => {
      try {
        const session = await InterviewSession.findOne({
          _id: sessionId,
          user: socket.user._id,
        });
        if (!session) {
          return socket.emit("interview:error", { message: "Session not found" });
        }
        if (session.status === "completed") {
          return socket.emit("interview:complete", {
            feedback: {
              score: session.score,
              strengths: session.strengths,
              improvements: session.improvements,
              summary: session.summary,
            },
          });
        }
        await finalizeSession(socket, session);
      } catch (err) {
        console.error("interview:end error:", err);
        socket.emit("interview:error", {
          message: "Failed to end interview session",
        });
      }
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

async function finalizeSession(socket, session) {
  // Drop trailing unanswered question from evaluation context
  const answeredLog = session.qaLog.filter((qa) => qa.answer?.trim());

  const result = await evaluateInterview(
    session.domain,
    session.role,
    answeredLog.length ? answeredLog : session.qaLog
  );

  session.score = result.score;
  session.strengths = result.strengths;
  session.improvements = result.improvements;
  session.summary = result.summary;
  session.status = "completed";
  await session.save();

  socket.emit("interview:complete", {
    feedback: {
      score: result.score,
      strengths: result.strengths,
      improvements: result.improvements,
      summary: result.summary,
    },
  });
}
