import { useEffect, useState } from "react";

type Session = {
  id: number;
  mentor_id: number;
  mentee_id: number;
  date: string;
  feedback: string | null;
  rating: number | null;
};

export default function FeedbackForm() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [rating, setRating] = useState(5);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState("");

  // ✅ Get token only on client
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedToken = localStorage.getItem("token");
      setToken(storedToken);
    }
  }, []);

  // ✅ Fetch mentee sessions
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:4000/sessions", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSessions(data);
        } else {
          setError(data.error || "Failed to load sessions");
        }
      })
      .catch(() => setError("Network error"));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession || !feedback || !rating || !token) return;

    try {
      const res = await fetch(`http://localhost:4000/feedback/${selectedSession}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sessionId: selectedSession,
          feedback,
          rating,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to submit feedback");
      } else {
        alert("✅ Feedback submitted!");
        setFeedback("");
        setRating(5);
        setSelectedSession(null);
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Submit Feedback</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      {sessions.length === 0 ? (
        <p>No sessions available.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            Select Session:
            <select
              value={selectedSession || ""}
              onChange={(e) => setSelectedSession(Number(e.target.value))}
              className="block w-full mt-1 p-2 border rounded"
              required
            >
              <option value="">-- Choose a session --</option>
              {sessions.map((s) => (
                <option key={s.id} value={s.id}>
                  Session #{s.id} on {new Date(s.date).toLocaleDateString()}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            Feedback:
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="block w-full mt-1 p-2 border rounded"
              required
            />
          </label>

          <label className="block">
            Rating:
            <input
              type="number"
              min={1}
              max={5}
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="block w-full mt-1 p-2 border rounded"
              required
            />
          </label>

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Submit
          </button>
        </form>
      )}
    </div>
  );
}