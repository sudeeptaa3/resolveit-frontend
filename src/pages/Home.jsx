import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const steps = [
  { title: "1. Report", text: "Describe the problem, add a photo and pin the location." },
  { title: "2. Track", text: "Follow your complaint live, from received to fixed." },
  { title: "3. Resolve", text: "Confirm the fix yourself. If it isn't solved, it reopens." },
];

export default function Home() {
  const { user } = useAuth();
  const [complaintId, setComplaintId] = useState("");
  const navigate = useNavigate();
  const isAdmin = user && user.role === "admin";

  const handleTrack = (e) => {
    e.preventDefault();
    if (complaintId.trim()) navigate(`/track?id=${complaintId.trim()}`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4">
      <section className="py-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800">
          Report it. Track it. <span className="text-blue-600">Resolve it.</span>
        </h1>
        <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
          A transparent complaint system where every issue is tracked, escalated
          on time, and closed only when you confirm it is fixed.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          {!isAdmin && (
            <Link
              to="/file"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
            >
              File a Complaint
            </Link>
          )}
          <Link
            to="/track"
            className="bg-white text-blue-600 border border-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-blue-50"
          >
            Track Complaint
          </Link>
        </div>
      </section>

      <section className="bg-white rounded-xl shadow-sm p-6 max-w-xl mx-auto">
        <h2 className="text-lg font-semibold text-slate-800">Already filed a complaint?</h2>
        <form onSubmit={handleTrack} className="mt-3 flex gap-2">
          <input
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            placeholder="Enter complaint ID, e.g. RI-1024"
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700">
            Track
          </button>
        </form>
      </section>

      <section className="py-16">
        <h2 className="text-2xl font-bold text-slate-800 text-center">How it works</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-blue-600">{s.title}</h3>
              <p className="mt-2 text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}