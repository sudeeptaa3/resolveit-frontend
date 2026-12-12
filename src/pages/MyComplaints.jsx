import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useComplaints } from "../store/ComplaintContext";
import SlaCountdown from "../components/SlaCountdown";
import { STAGES } from "../data/mockComplaints";

const stageColor = [
  "bg-slate-100 text-slate-700",
  "bg-purple-100 text-purple-700",
  "bg-blue-100 text-blue-700",
  "bg-orange-100 text-orange-700",
  "bg-green-100 text-green-700",
];

export default function MyComplaints() {
  const { user } = useAuth();
  const { complaints } = useComplaints();
  const mine = complaints.filter((c) => c.ownerEmail === user.email);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">My Complaints</h1>
        <Link to="/file" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          New complaint
        </Link>
      </div>

      {mine.length === 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-8 text-center text-slate-500">
          You haven't filed any complaints yet.
        </div>
      )}

      <div className="mt-6 space-y-4">
        {mine.map((c) => (
          <Link
            key={c.id}
            to={`/track?id=${c.id}`}
            className="block bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-500">{c.id}</p>
                <h2 className="font-semibold text-slate-800">{c.title}</h2>
                <p className="text-sm text-slate-500">{c.location}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${stageColor[c.stage]}`}>
                {STAGES[c.stage]}
              </span>
            </div>
            <div className="mt-3">
              <SlaCountdown dueAt={c.dueAt} stopped={c.stage >= 3} />
              {c.stage === 3 && (
                <span className="ml-3 text-sm font-medium text-orange-600">Waiting for your confirmation</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}