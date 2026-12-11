import { STAGES } from "../data/mockComplaints";

export default function StatusTimeline({ current, history }) {
  return (
    <ol>
      {STAGES.map((label, i) => {
        const done = i < current || (i === current && current === STAGES.length - 1);
        const active = i === current && !done;
        const entry = i <= current ? [...history].reverse().find((h) => h.stage === i) : null;

        return (
          <li key={label} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold shrink-0
                ${done ? "bg-green-500 text-white" : ""}
                ${active ? "bg-blue-600 text-white ring-4 ring-blue-100 animate-pulse" : ""}
                ${!done && !active ? "bg-slate-200 text-slate-500" : ""}`}
              >
                {done ? "✓" : i + 1}
              </div>
              {i < STAGES.length - 1 && (
                <div className={`w-1 flex-1 min-h-10 ${i < current ? "bg-green-500" : "bg-slate-200"}`} />
              )}
            </div>

            <div className="pb-6">
              <p className={`font-semibold ${active ? "text-blue-600" : done ? "text-slate-800" : "text-slate-400"}`}>
                {label}
              </p>
              {entry && (
                <>
                  <p className="text-sm text-slate-600">{entry.note}</p>
                  <p className="text-xs text-slate-400">{new Date(entry.time).toLocaleString()}</p>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}