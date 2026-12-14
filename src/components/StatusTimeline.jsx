import { STAGES } from "../data/mockComplaints";
import { useLanguage } from "../i18n/LanguageContext";

export default function StatusTimeline({ current, history }) {
  const { t, tn, locale } = useLanguage();

  return (
    <ol>
      {STAGES.map((_, i) => {
        const label = t("stage_" + i);
        const done = i < current || (i === current && current === STAGES.length - 1);
        const active = i === current && !done;
        const entry = i <= current ? [...history].reverse().find((h) => h.stage === i) : null;

        return (
          <li key={i} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0
                ${done ? "bg-green-600 text-white" : ""}
                ${active ? "bg-blue-600 text-white ring-4 ring-blue-100 animate-pulse" : ""}
                ${!done && !active ? "bg-slate-200 text-slate-600" : ""}`}
              >
                {done ? "✓" : i + 1}
              </div>
              {i < STAGES.length - 1 && (
                <div className={`w-1 flex-1 min-h-10 ${i < current ? "bg-amber-400" : "bg-slate-200"}`} />
              )}
            </div>

            <div className="pb-6">
              <p className={`font-semibold ${active ? "text-blue-600" : done ? "text-slate-800" : "text-slate-500"}`}>
                {label}
              </p>
              {entry && (
                <>
                  <p className="text-sm text-slate-600">{tn(entry.note)}</p>
                  <p className="text-xs text-slate-500">{new Date(entry.time).toLocaleString(locale)}</p>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}