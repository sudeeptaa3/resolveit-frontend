import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import StatusTimeline from "../components/StatusTimeline";
import SlaCountdown from "../components/SlaCountdown";
import { STAGES } from "../data/mockComplaints";
import { useComplaints } from "../store/ComplaintContext";
import { useAuth } from "../auth/AuthContext";

const priorityColor = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

export default function TrackComplaint() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("id") || "").trim().toUpperCase();
  const [input, setInput] = useState(query);
  const { user } = useAuth();
  const { getComplaint, getByToken, updateComplaint } = useComplaints();

  const isToken = query.startsWith("TK-");
  const found = isToken ? getByToken(query) : getComplaint(query);

  // Anonymous complaints can be opened by ID only by staff. Everyone else needs the token.
  const isStaff = user && user.role !== "citizen";
  const locked = found && found.anonymous && !isToken && !isStaff;
  const complaint = locked ? null : found;

  const handleSearch = (e) => {
    e.preventDefault();
    if (input.trim()) setSearchParams({ id: input.trim() });
  };

  const confirmFixed = () =>
    updateComplaint(
      complaint.id,
      { stage: 4 },
      { stage: 4, note: "Citizen confirmed the fix" }
    );

  const reopen = () =>
    updateComplaint(
      complaint.id,
      {
        stage: 2,
        reopened: complaint.reopened + 1,
        dueAt: new Date(Date.now() + 24 * 3600000).toISOString(),
      },
      { stage: 2, note: "Citizen reported the issue is not fixed. Complaint reopened" }
    );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Track Complaint</h1>

      <form onSubmit={handleSearch} className="bg-white rounded-xl shadow-sm p-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Complaint ID (RI-1024) or secret code (TK-ABC123)"
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700">
          Track
        </button>
      </form>

      {!query && (
        <p className="mt-6 text-slate-500">
          Enter a complaint ID or an anonymous secret code above. Demo IDs: RI-1024, RI-1025, RI-1026.
        </p>
      )}

      {query && !found && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
          <p className="font-semibold text-slate-800">No complaint found for "{query}"</p>
          <p className="mt-1 text-sm text-slate-500">Check the code and try again.</p>
        </div>
      )}

      {locked && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
          <p className="font-semibold text-slate-800">🔒 This complaint is private</p>
          <p className="mt-1 text-sm text-slate-500">
            It was filed anonymously. Enter the secret code you received (it starts with TK-) to see it.
          </p>
        </div>
      )}

      {complaint && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">
                {complaint.id}
                {complaint.anonymous && " · Anonymous"}
              </p>
              <h2 className="text-xl font-semibold text-slate-800">{complaint.title}</h2>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityColor[complaint.priority]}`}>
              {complaint.priority} priority
            </span>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 text-sm text-slate-600">
            <p><span className="font-medium">Category:</span> {complaint.category}</p>
            <p><span className="font-medium">Location:</span> {complaint.location}</p>
            <p><span className="font-medium">Department:</span> {complaint.department}</p>
            <p><span className="font-medium">Officer:</span> {complaint.officer}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <SlaCountdown dueAt={complaint.dueAt} stopped={complaint.stage >= 3} />
            {complaint.reopened > 0 && (
              <span className="text-sm text-orange-600">Reopened {complaint.reopened}x</span>
            )}
          </div>

          <hr className="my-6 border-slate-200" />

          <StatusTimeline current={complaint.stage} history={complaint.history} />

          {complaint.stage === 3 && (
            <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="font-medium text-slate-800">The officer marked this as fixed. Is it really solved?</p>
              <p className="text-sm text-slate-600">A complaint is only closed after you confirm.</p>
              <div className="mt-3 flex gap-3">
                <button onClick={confirmFixed} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                  Yes, it's fixed
                </button>
                <button onClick={reopen} className="bg-white border border-red-300 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50">
                  No, reopen it
                </button>
              </div>
            </div>
          )}

          {complaint.stage === STAGES.length - 1 && (
            <p className="mt-2 text-green-700 font-medium">This complaint is resolved and verified. Thank you!</p>
          )}
        </div>
      )}
    </div>
  );
}