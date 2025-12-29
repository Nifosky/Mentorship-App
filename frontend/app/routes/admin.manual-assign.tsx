import { useEffect, useState } from "react";
import { useNavigate } from "@remix-run/react";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function ManualAssignPage() {
  const navigate = useNavigate();
  const [mentors, setMentors] = useState<User[]>([]);
  const [mentees, setMentees] = useState<User[]>([]);
  const [mentorId, setMentorId] = useState<number | null>(null);
  const [menteeId, setMenteeId] = useState<number | null>(null);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Fetch mentors and mentees
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:4000/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.users) {
          setMentors(data.users.filter((u: User) => u.role === "mentor"));
          setMentees(data.users.filter((u: User) => u.role === "mentee"));
        }
      })
      .catch(() => setError("Failed to load users"));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!mentorId || !menteeId) {
      setError("Please select both a mentor and mentee");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/admin/assign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ mentorId, menteeId }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("✅ Mentor assigned successfully!");
        setMentorId(null);
        setMenteeId(null);
      } else {
        setError(data.error || "Failed to assign mentor");
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">🔗 Manual Assign</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      {success && <p className="text-green-600 mb-2">{success}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Select Mentor:</label>
          <select
            value={mentorId || ""}
            onChange={(e) => setMentorId(Number(e.target.value))}
            className="w-full border p-2 rounded"
          >
            <option value="">-- Choose Mentor --</option>
            {mentors.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-1 font-medium">Select Mentee:</label>
          <select
            value={menteeId || ""}
            onChange={(e) => setMenteeId(Number(e.target.value))}
            className="w-full border p-2 rounded"
          >
            <option value="">-- Choose Mentee --</option>
            {mentees.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Assign Mentor
        </button>
      </form>

      <button
        onClick={() => navigate("/dashboard")}
        className="mt-4 w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600"
      >
        🔙 Back to Dashboard
      </button>
    </div>
  );
}