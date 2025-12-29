import { useEffect, useState } from "react";

type RequestItem = {
  id: number;
  mentee_name: string;
  mentee_email: string;
  status: string;
};

export default function ReceivedRequests() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [error, setError] = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchRequests = async () => {
    try {
      const res = await fetch("http://localhost:4000/requests/received", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      console.log("📥 Received requests:", data);

     if (Array.isArray(data.requests)) {
     setRequests(data.requests);
     } else {
     setError(data.error || "Failed to load requests");
     }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Network error");
    }
  };

  const handleUpdate = async (id: number, status: string) => {
    try {
      const res = await fetch(`http://localhost:4000/requests/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ Request updated!");
        fetchRequests(); // refresh list
      } else {
        alert(data.error || "Failed to update");
      }
    } catch (err) {
      console.error("Update error:", err);
      alert("Network error");
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Received Session Requests</h2>
      {error && <p className="text-red-500">{error}</p>}
      {requests.length === 0 ? (
        <p>No requests received.</p>
      ) : (
        <ul className="space-y-4">
          {requests.map((req) => (
            <li key={req.id} className="border p-4 rounded">
              <p><strong>Mentee:</strong> {req.mentee_name}</p>
              <p><strong>Email:</strong> {req.mentee_email}</p>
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
              {req.status.toLowerCase() === "pending" &&(
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => handleUpdate(req.id, "accepted")}
                    className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleUpdate(req.id, "rejected")}
                    className="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
                  >
                    Reject
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}