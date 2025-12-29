import { useEffect, useState } from "react";

type FeedbackItem = {
  id: number;
  mentee_name: string;
  rating: number;
  feedback: string;
};

export default function MentorFeedback() {
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [error, setError] = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    const fetchFeedback = async () => {
      try {
        const res = await fetch("http://localhost:4000/sessions/feedback", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        console.log("✅ Mentor feedback:", data);

        if (res.ok) {
          setFeedbacks(data);
        } else {
          setError(data.error || "Failed to fetch feedback");
        }
      } catch (err) {
        console.error("Error fetching mentor feedback:", err);
        setError("Network error");
      }
    };

    fetchFeedback();
  }, []);

  return (
    <div className="max-w-4xl mx-auto mt-10 p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-4">Feedback from Mentees</h2>
      {error && <p className="text-red-500">{error}</p>}

      {feedbacks.length === 0 ? (
        <p>No feedback received yet.</p>
      ) : (
        <ul className="space-y-4">
          {feedbacks.map((item) => (
            <li key={item.id} className="border p-4 rounded shadow">
              <p><strong>Mentee:</strong> {item.mentee_name}</p>
              <p><strong>Rating:</strong> ⭐ {item.rating}/5</p>
              <p><strong>Feedback:</strong> {item.feedback}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}