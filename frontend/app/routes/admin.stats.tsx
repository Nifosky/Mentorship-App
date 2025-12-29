import { useEffect, useState } from "react";
import { useNavigate } from "@remix-run/react";

type Stats = {
  total_users: number;
  total_mentors: number;
  total_mentees: number;
  total_sessions: number;
};

export default function AdminStatsPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:4000/admin/stats", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.total_users) {
          setStats(data);
        } else {
          setError(data.error || "Failed to load stats");
        }
      })
      .catch(() => setError("Network error"));
  }, [token]);

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-6">📊 Platform Statistics</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      {!stats ? (
        <p>Loading stats...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          <StatCard label="👥 Total Users" value={stats.total_users} color="bg-blue-500" />
          <StatCard label="🎓 Total Mentors" value={stats.total_mentors} color="bg-green-500" />
          <StatCard label="🙋 Total Mentees" value={stats.total_mentees} color="bg-purple-500" />
          <StatCard label="📅 Total Sessions" value={stats.total_sessions} color="bg-orange-500" />
        </div>
      )}

      <button
        onClick={() => navigate("/dashboard")}
        className="mt-6 w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600"
      >
        🔙 Back to Dashboard
      </button>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`${color} text-white p-4 rounded-lg shadow-lg`}>
      <h3 className="text-lg font-semibold">{label}</h3>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}