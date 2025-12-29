import { useEffect, useState } from "react";

type SessionItem = {
  id: number;
  mentor_name: string;
  mentor_email: string;
  status: string;
};

export default function SentSessions() {
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [error, setError] = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchSessions = async () => {
    try {
      const res = await fetch("http://localhost:4000/sessions", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (res.ok) {
        setSessions(data);
      } else {
        setError(data.error || "Failed to load sessions");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Network error");
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Sent Sessions</h2>
      {error && <p className="text-red-500">{error}</p>}
      {sessions.length === 0 ? (
        <p>No sessions found.</p>
      ) : (
        <ul className="space-y-4">
          {sessions.map((session) => (
            <li key={session.id} className="border p-4 rounded">
              <p><strong>Mentor:</strong> {session.mentor_name}</p>
              <p><strong>Email:</strong> {session.mentor_email}</p>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`font-semibold ${
                    session.status === "ACCEPTED"
                      ? "text-green-600"
                      : session.status === "REJECTED"
                      ? "text-red-600"
                      : "text-yellow-600"
                  }`}
                >
                  {session.status}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}