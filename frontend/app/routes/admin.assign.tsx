import { useEffect, useState } from "react";
import { useNavigate } from "@remix-run/react";

type User = {
  id: number;
  name: string;
  role: string;
};

export default function AdminAssignPage() {
  const navigate = useNavigate();
  const [mentors, setMentors] = useState<User[]>([]);
  const [mentees, setMentees] = useState<User[]>([]);
  const [mentorId, setMentorId] = useState<number | null>(null);
  const [menteeId, setMenteeId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // ✅ Fetch mentors and mentees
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
        } else {
          setError(data.error || "Failed to load users");
        }
      })
      .catch(() => setError("Network error"));
  }, [token]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!mentorId || !menteeId) {
      return setError("Both mentor and mentee must be selected");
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

      if (!res.ok) {
        setError(data.error || "Failed to assign mentor");
      } else {
        setMessage("✅ Mentor successfully assigned!");
        setMentorId(null);
        setMenteeId(null);
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-bold mb-4">🔗 Manual Mentor Assignment</h2>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      {message && <p className="text-green-600 mb-2">{message}</p>}

      <form onSubmit={handleAssign} className="space-y-4">
        {/* Mentor Dropdown */}
        <select
          value={mentorId || ""}
          onChange={(e) => setMentorId(Number(e.target.value))}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">-- Select Mentor --</option>
          {mentors.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        {/* Mentee Dropdown */}
        <select
          value={menteeId || ""}
          onChange={(e) => setMenteeId(Number(e.target.value))}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">-- Select Mentee --</option>
          {mentees.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          ✅ Assign Mentor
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