import { useEffect, useState } from "react";

type RequestItem = {
  id: number;
  mentor_name: string;
  mentor_email: string;
  status: string;
};

export default function SentRequests() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSentRequests = async () => {
      try {
        if (typeof window === "undefined") return;

        const token = localStorage.getItem("token");
        if (!token) {
          setError("Not authenticated");
          return;
        }

        const res = await fetch("http://localhost:4000/requests/sent", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        console.log("📦 Sent requests:", data);

        if (Array.isArray(data.requests)) {
          setRequests(data.requests);
        } else if (data.error) {
          setError(data.error);
        } else {
          setError("Unexpected server response");
        }
      } catch (err) {
        console.error("❌ Error fetching sent requests:", err);
        setError("Network error");
      }
    };

    fetchSentRequests();
  }, []);

  if (error) {
    return <div className="text-red-600 mt-10 text-center">{error}</div>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">My Sent Session Requests</h2>
      {requests.length === 0 ? (
        <p>You haven't sent any session requests yet.</p>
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
                    req.status === "accepted"
                      ? "text-green-600"
                      : req.status === "rejected"
                      ? "text-red-600"
                      : "text-yellow-600"
                  }`}
                >
                  {req.status}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}