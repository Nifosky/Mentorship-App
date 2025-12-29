import { useEffect, useState } from "react";

type RequestItem = {
  id: number;
  mentor_name: string;
  mentor_email: string;
  status: string;
  feedback?: string;
};

export default function SentRequests() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [error, setError] = useState("");
  const [feedbacks, setFeedbacks] = useState<{ [key: number]: string }>({});

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchRequests = async () => {
    try {
      const res = await fetch("http://localhost:4000/requests/sent", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      console.log("📥 Sessions:", data);

      if (res.ok) {
        setRequests(data.requests);
      } else {
        setError(data.error || "Failed to load requests");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Network error");
    }
  };

  const handleSubmitFeedback = async (id: number) => {
  const feedback = feedbacks[id];
  const rating = 5; // Or ask the user with a prompt/select

  if (!feedback) return alert("Feedback cannot be empty");

  try {
    const res = await fetch(`http://localhost:4000/feedback/${id}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ feedback, rating }),
    });

    const data = await res.json();

    if (res.ok) {
      alert("✅ Feedback submitted");
      setFeedbacks((prev) => ({ ...prev, [id]: "" }));
      fetchRequests(); // refresh list
    } else {
      alert(data.error || "Failed to submit feedback");
    }
  } catch (err) {
    console.error("Feedback error:", err);
    alert("Network error");
  }
};

  useEffect(() => {
    fetchRequests();
  }, []);

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Sent Session Requests</h2>
      {error && <p className="text-red-500">{error}</p>}
      {requests.length === 0 ? (
        <p>No requests sent.</p>
      ) : (
        <ul className="space-y-4">
          {requests.map((req) => (
            <li key={req.id} className="border p-4 rounded">
              <p><strong>Mentor:</strong> {req.mentor_name}</p>
              <p><strong>Email:</strong> {req.mentor_email}</p>
              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`font-semibold ${
                    req.status === "ACCEPTED"
                      ? "text-green-600"
                      : req.status === "REJECTED"
                      ? "text-red-600"
                      : "text-yellow-600"
                  }`}
                >
                  {req.status}
                </span>
              </p>

              {req.status === "ACCEPTED" && (
                <>
                  <textarea
                    className="w-full mt-2 p-2 border rounded"
                    placeholder="Leave feedback..."
                    value={feedbacks[req.id] || ""}
                    onChange={(e) =>
                      setFeedbacks({ ...feedbacks, [req.id]: e.target.value })
                    }
                  />
                  <button
                    onClick={() => handleSubmitFeedback(req.id)}
                    className="mt-2 bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
                  >
                    Submit Feedback
                  </button>
                </>
              )}

              {req.feedback && (
                <p className="mt-2 text-sm text-gray-600">
                  <strong>Your Feedback:</strong> {req.feedback}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}