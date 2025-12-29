import { useEffect, useState } from "react";
import { useNavigate } from "@remix-run/react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:4000/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => navigate("/login"));
  }, []);

  if (!user) return <div className="text-center mt-10">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 relative">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          👋 Welcome, {user.name}
        </h1>
        <p className="text-gray-600 mb-8">
          You are logged in as <strong>{user.role}</strong>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mentee Links */}
          {user.role === "mentee" && (
            <>
              <DashboardCard label="🔍 Search Mentors" onClick={() => navigate("/mentors")} />
              <DashboardCard label="📤 Sent Requests" onClick={() => navigate("/sent")} />
              <DashboardCard label="📅 My Sessions" onClick={() => navigate("/sessions")} />
              <DashboardCard label="📝 Submit Feedback" onClick={() => navigate("/feedback")} />
            </>
          )}

          {/* Mentor Links */}
          {user.role === "mentor" && (
            <>
              <DashboardCard label="📥 Received Requests" onClick={() => navigate("/received")} />
              <DashboardCard label="🌟 Mentee Feedback" onClick={() => navigate("/mentor-feedback")} />
            </>
          )}

          {/* Admin Links */}
          {user.role === "admin" && (
            <>
              <DashboardCard label="👤 Add User" onClick={() => navigate("/admin/add-user")} />
              <DashboardCard label="📋 View All Users" onClick={() => navigate("/admin/users")} />
              <DashboardCard label="🤝 View Matches" onClick={() => navigate("/admin/matches")} />
              <DashboardCard label="📊 View Stats" onClick={() => navigate("/admin/stats")} />
              <DashboardCard label="🔗 Manual Assign" onClick={() => navigate("/admin/manual-assign")} />
            </>
          )}
        </div>

        {/* Logout button - Bottom Right */}
        <div className="absolute bottom-6 right-6">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/login");
            }}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg shadow transition"
          >
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
}

function DashboardCard({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white p-6 rounded-xl shadow-lg transition transform hover:scale-105"
    >
      <h2 className="text-xl font-semibold">{label}</h2>
    </div>
  );
}