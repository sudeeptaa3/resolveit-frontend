import { Link } from "react-router-dom";
import { useComplaints } from "../store/ComplaintContext";
import SlaCountdown from "../components/SlaCountdown";
import { STAGES } from "../data/mockComplaints";

const LEVELS = ["Department Officer", "Department Head", "Municipal Commissioner"];

const priorityColor = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

export default function Escalations() {
  const { complaints, updateComplaint } = useComplaints();

  const overdue = complaints
    .filter((c) => c.stage < 3 && new Date(c.dueAt).getTime() < Date.now())
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));

  const escalate = (c) => {
    const level = Math.min((c.escalationLevel || 0) + 1, LEVELS.length - 1);
    updateComplaint(
      c.id,
      {
        escalationLevel: level,
        priority: "High",
        dueAt: new Date(Date.now() + 12 * 3600000).toISOString(),
      },
      {
        stage: c.stage,
        note: `SLA missed. Escalated to ${LEVELS[level]}. New deadline: 12 hours`,
      }
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800">Escalations</h1>
      <p className="mt-1 text-slate-600">
        Complaints that missed their deadline. Escalating raises priority, moves the complaint
        up the ladder and sets a new 12 hour deadline.
      </p>

      <div className="mt-6 bg-white rounded-xl shadow-sm p-4 flex flex-wrap items-center gap-2 text-sm">
        {LEVELS.map((l, i) => (
          <span key={l} className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
              Level {i + 1}: {l}
            </span>
            {i < LEVELS.length - 1 && <span className="text-slate-400">→</span>}
          </span>
        ))}
      </div>

      {overdue.length === 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-8 text-center text-slate-500">
          Nothing is overdue right now. 🎉
        </div>
      )}

      <div className="mt-6 space-y-4">
        {overdue.map((c) => {
          const level = c.escalationLevel || 0;
          const atTop = level >= LEVELS.length - 1;
          return (
            <div key={c.id} className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link to={`/track?id=${c.id}`} className="text-sm text-blue-600 hover:underline">
                    {c.id}
                  </Link>
                  <h2 className="font-semibold text-slate-800">{c.title}</h2>
                  <p className="text-sm text-slate-500">
                    {c.location} · {c.department}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${priorityColor[c.priority]}`}>
                  {c.priority}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <SlaCountdown dueAt={c.dueAt} stopped={false} />
                <span className="text-slate-600">Status: {STAGES[c.stage]}</span>
                <span className="text-slate-600">
                  With: <span className="font-medium">{LEVELS[level]}</span>
                </span>
                {c.reports > 1 && (
                  <span className="px-2 py-1 rounded-full text-xs bg-indigo-100 text-indigo-700">
                    {c.reports} people affected
                  </span>
                )}
              </div>

              <div className="mt-4">
                {atTop ? (
                  <span className="text-sm text-red-600 font-medium">
                    Already at the top level. Needs direct follow-up.
                  </span>
                ) : (
                  <button
                    onClick={() => escalate(c)}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700"
                  >
                    Escalate to {LEVELS[level + 1]}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}