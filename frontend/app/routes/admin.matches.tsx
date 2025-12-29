import { useEffect, useState } from "react";
import { useNavigate } from "@remix-run/react";

type Match = {
  id: number;
  mentee_name: string;
  mentor_name: string;
  status: string;
};

export default function ViewMatchesPage() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState<Match[]>([]);
  const [error, setError] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:4000/admin/matches", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.matches) {
          setMatches(data.matches);
        } else {
          setError(data.error || "Failed to fetch matches");
        }
      })
      .catch(() => setError("Network error"));
  }, [token]);

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">🤝 Mentorship Matches</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {matches.length === 0 ? (
        <p>No matches found.</p>
      ) : (
        <table className="w-full border-collapse border border-gray-300 text-left">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">ID</th>
              <th className="border p-2">Mentee</th>
              <th className="border p-2">Mentor</th>
              <th className="border p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="border p-2">{m.id}</td>
                <td className="border p-2">{m.mentee_name}</td>
                <td className="border p-2">{m.mentor_name}</td>
                <td
                  className={`border p-2 font-semibold ${
                    m.status === "ACCEPTED"
                      ? "text-green-600"
                      : m.status === "REJECTED"
                      ? "text-red-600"
                      : "text-yellow-600"
                  }`}
                >
                  {m.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button
        onClick={() => navigate("/dashboard")}
        className="mt-4 w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600"
      >
        🔙 Back to Dashboard
      </button>
    </div>
  );
}