import { create } from "zustand";

const useInterviewStore = create((set) => ({
  sessionId: null,
  messages: [], // { sender: 'ai' | 'user', text: string }
  isComplete: false,
  finalFeedback: null,

  startSession: (sessionId, firstQuestion) =>
    set({
      sessionId,
      messages: [{ sender: "ai", text: firstQuestion }],
      isComplete: false,
      finalFeedback: null,
    }),

  addMessage: (sender, text) =>
    set((state) => ({ messages: [...state.messages, { sender, text }] })),

  completeSession: (feedback) =>
    set({ isComplete: true, finalFeedback: feedback }),

  resetSession: () =>
    set({ sessionId: null, messages: [], isComplete: false, finalFeedback: null }),
}));

export default useInterviewStore;
