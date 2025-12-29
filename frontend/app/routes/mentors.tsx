import { useEffect, useState } from "react";

type Mentor = {
  id: number;
  name: string;
  email: string;
  role: string; // ✅ included to match backend
};

export default function MentorList() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchMentors = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return setError("Not authenticated");

        const res = await fetch("http://localhost:4000/requests/mentors", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        console.log("📦 Mentors:", data);

        if (Array.isArray(data.mentors)) {
          setMentors(data.mentors);
        } else if (Array.isArray(data)) {
          setMentors(data);
        } else if (data.error) {
          setError(data.error);
        } else {
          setError("Unexpected server response");
        }
      } catch (err) {
        console.error("Error fetching mentors:", err);
        setError("Network error");
      }
    };

    fetchMentors();
  }, []);

  const requestSession = async (mentorId: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Not authenticated");

      const res = await fetch("http://localhost:4000/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ mentorId }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Session request sent!");
      } else {
        alert(data.error || "Request failed");
      }
    } catch (err) {
      console.error("Session request failed:", err);
      alert("Network error");
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Available Mentors</h2>
      {error && <p className="text-red-600">{error}</p>}
      {message && <p className="text-green-600">{message}</p>}
      {mentors.length === 0 ? (
        <p>No mentors available.</p>
      ) : (
        <ul className="space-y-4">
          {mentors.map((mentor) => (
            <li key={mentor.id} className="border p-4 rounded">
              <p><strong>Name:</strong> {mentor.name}</p>
              <p><strong>Email:</strong> {mentor.email}</p>
              <p><strong>Role:</strong> {mentor.role}</p>
              <button
                onClick={() => requestSession(mentor.id)}
                className="mt-2 bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
              >
                Request Session
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}