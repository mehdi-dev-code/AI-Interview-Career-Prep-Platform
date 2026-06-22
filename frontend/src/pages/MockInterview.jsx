import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Navbar from "../components/Navbar";
import useAuthStore from "../store/authStore";
import useInterviewStore from "../store/interviewStore";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export default function MockInterview() {
  const { token } = useAuthStore();
  const {
    sessionId,
    messages,
    isComplete,
    finalFeedback,
    startSession,
    addMessage,
    completeSession,
    resetSession,
  } = useInterviewStore();

  const [domain, setDomain] = useState("");
  const [role, setRole] = useState("");
  const [answer, setAnswer] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      auth: { token },
    });

    socketRef.current.on("interview:question", ({ question }) => {
      setAiThinking(false);
      addMessage("ai", question);
    });

    socketRef.current.on("interview:complete", ({ feedback }) => {
      setAiThinking(false);
      completeSession(feedback);
    });

    socketRef.current.on("interview:error", ({ message }) => {
      setAiThinking(false);
      addMessage("ai", `Error: ${message}`);
    });

    return () => socketRef.current.disconnect();
  }, [token]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleStart = (e) => {
    e.preventDefault();
    setConnecting(true);
    setAiThinking(true);
    socketRef.current.emit("interview:start", { domain, role }, (res) => {
      setConnecting(false);
      if (res?.sessionId) {
        startSession(res.sessionId, res.firstQuestion);
        setAiThinking(false);
      }
    });
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    addMessage("user", answer);
    setAiThinking(true);
    socketRef.current.emit("interview:answer", {
      sessionId,
      answer,
    });
    setAnswer("");
  };

  const handleEnd = () => {
    setAiThinking(true);
    socketRef.current.emit("interview:end", { sessionId });
  };

  const handleRestart = () => {
    resetSession();
    setDomain("");
    setRole("");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="max-w-3xl w-full mx-auto px-6 py-8 flex-1 flex flex-col">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Mock Interview
        </h1>
        <p className="text-gray-500 mb-6">
          Practice live with an AI interviewer tailored to your target role.
        </p>

        {!sessionId && !isComplete && (
          <form
            onSubmit={handleStart}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Domain
              </label>
              <input
                type="text"
                placeholder="e.g. MERN Stack Development"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Role
              </label>
              <input
                type="text"
                placeholder="e.g. Junior MERN Stack Developer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <button
              type="submit"
              disabled={connecting}
              className="bg-primary-600 hover:bg-primary-700 text-white font-medium px-5 py-2.5 rounded-lg text-sm disabled:opacity-60"
            >
              {connecting ? "Starting..." : "Start Interview"}
            </button>
          </form>
        )}

        {sessionId && !isComplete && (
          <div className="flex-1 flex flex-col bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 max-h-[60vh]">
              {messages.map((m, i) => (
                <ChatBubble key={i} sender={m.sender} text={m.text} />
              ))}
              {aiThinking && <ChatBubble sender="ai" text="Typing..." muted />}
              <div ref={scrollRef} />
            </div>
            <form
              onSubmit={handleSend}
              className="border-t border-gray-100 p-3 flex gap-2"
            >
              <input
                type="text"
                placeholder="Type your answer..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                Send
              </button>
              <button
                type="button"
                onClick={handleEnd}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium"
              >
                End
              </button>
            </form>
          </div>
        )}

        {isComplete && finalFeedback && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Session Results</h2>
              <span className="text-primary-600 font-bold text-lg">
                {finalFeedback.score}%
              </span>
            </div>
            <FeedbackList title="Strengths" items={finalFeedback.strengths} />
            <FeedbackList
              title="Areas to Improve"
              items={finalFeedback.improvements}
            />
            {finalFeedback.summary && (
              <p className="text-sm text-gray-600">{finalFeedback.summary}</p>
            )}
            <button
              onClick={handleRestart}
              className="bg-primary-600 hover:bg-primary-700 text-white font-medium px-5 py-2.5 rounded-lg text-sm"
            >
              Start New Session
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatBubble({ sender, text, muted }) {
  const isUser = sender === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
          isUser
            ? "bg-primary-600 text-white"
            : muted
            ? "bg-gray-100 text-gray-400 italic"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {text}
      </div>
    </div>
  );
}

function FeedbackList({ title, items }) {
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
