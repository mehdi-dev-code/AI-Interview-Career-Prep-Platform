import api from "./client";

// Resume
export const uploadResume = (formData) =>
  api.post("/resume/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const getResumeFeedback = (resumeId) =>
  api.get(`/resume/${resumeId}/feedback`);

// Interview sessions
export const startInterviewSession = (data) =>
  api.post("/interview/start", data); // { role, domain }

export const submitAnswer = (sessionId, data) =>
  api.post(`/interview/${sessionId}/answer`, data); // { questionId, answer }

export const endInterviewSession = (sessionId) =>
  api.post(`/interview/${sessionId}/end`);

export const getSessionHistory = () => api.get("/interview/history");

export const getSessionById = (sessionId) =>
  api.get(`/interview/${sessionId}`);
