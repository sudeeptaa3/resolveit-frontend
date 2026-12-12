import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const inputClass =
  "w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (from) {
      navigate(from, { replace: true });
    } else {
      navigate(result.user.role === "citizen" ? "/" : "/dashboard");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h1 className="text-2xl font-bold text-slate-800">Welcome back</h1>
        <p className="text-sm text-slate-500 mt-1">Log in to file and track complaints.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
            Log in
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600 text-center">
          New here?{" "}
          <Link to="/register" className="text-blue-600 hover:underline">
            Create an account
          </Link>
        </p>

        <div className="mt-6 bg-slate-50 rounded-lg p-3 text-xs text-slate-600">
          <p className="font-medium text-slate-700">Demo accounts (password: 1234)</p>
          <p>citizen@demo.com</p>
          <p>officer@demo.com (Electricity), meena@demo.com (Sanitation)</p>
          <p>water@demo.com (Water), roads@demo.com (Roads)</p>
          <p>admin@demo.com</p>
        </div>
      </div>
    </div>
  );
}