import { useState, useEffect  } from "react";
import { useNavigate } from "@remix-run/react";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  console.log("🚀 Form submitted");

  try {
    console.log("📡 Sending request to backend...");
    const res = await fetch("http://localhost:4000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    console.log("✅ Login response:", data);

    if (!res.ok) {
      console.log("❌ Server responded with error");
      setError(data.error || "Login failed");
      return;
    }

    if (data.token) {
      console.log("💾 Saving token:", data.token);
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } else {
      setError("No token received");
    }
  } catch (err) {
    console.error("❌ Network error:", err);
    setError("Network error");
  }
};

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      {error && <p className="text-red-500">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          name="email"
          placeholder="Email"
          className="w-full border p-2 rounded"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          className="w-full border p-2 rounded"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Log In
        </button>
      </form>
    </div>
  );
}