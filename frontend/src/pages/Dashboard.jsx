import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSessionHistory } from "../api/interview";
import Navbar from "../components/Navbar";
import useAuthStore from "../store/authStore";

export default function Dashboard() {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSessionHistory()
      .then(({ data }) => setSessions(data.sessions || []))
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, []);

  const avgScore =
    sessions.length > 0
      ? Math.round(
          sessions.reduce((sum, s) => sum + (s.score || 0), 0) / sessions.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">
          Welcome back, {user?.name?.split(" ")[0] || "there"}
        </h1>
        <p className="text-gray-500 mb-6">
          Track your progress and keep practicing.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Sessions Completed" value={sessions.length} />
          <StatCard label="Average Score" value={`${avgScore}%`} />
          <StatCard
            label="Last Session"
            value={
              sessions[0]
                ? new Date(sessions[0].createdAt).toLocaleDateString()
                : "—"
            }
          />
        </div>

        <div className="flex gap-3 mb-8">
          <Link
            to="/interview"
            className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
          >
            Start Mock Interview
          </Link>
          <Link
            to="/resume"
            className="bg-white border border-gray-200 hover:border-primary-300 text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium"
          >
            Upload Resume
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Past Sessions</h2>
          </div>
          {loading ? (
            <p className="px-6 py-6 text-sm text-gray-500">Loading...</p>
          ) : sessions.length === 0 ? (
            <p className="px-6 py-6 text-sm text-gray-500">
              No sessions yet. Start your first mock interview.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {sessions.map((s) => (
                <li
                  key={s._id}
                  className="px-6 py-4 flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-medium text-gray-900">{s.domain} — {s.role}</p>
                    <p className="text-gray-400">
                      {new Date(s.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="font-semibold text-primary-600">
                    {s.score ?? "—"}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <p className="text-gray-500 text-xs mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
