import { Link } from "react-router-dom";
import { useComplaints } from "../store/ComplaintContext";
import { useLanguage } from "../i18n/LanguageContext";
import SlaCountdown from "../components/SlaCountdown";

// Stored in English (they are saved in the timeline) and translated when shown
const LEVELS = ["Department Officer", "Department Head", "Municipal Commissioner"];

const priorityColor = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-amber-50 text-amber-600 border border-amber-200",
  Low: "bg-green-100 text-green-700",
};

export default function Escalations() {
  const { complaints, updateComplaint } = useComplaints();
  const { t, tv, tc } = useLanguage();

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

  const levelName = (i) => t("lvl_" + LEVELS[i]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-blue-600">{t("es_title")}</h1>
      <p className="mt-1 text-slate-600">{t("es_sub")}</p>

      <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-center gap-2 text-sm">
        {LEVELS.map((_, i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
              {t("es_level", { n: i + 1, name: levelName(i) })}
            </span>
            {i < LEVELS.length - 1 && <span className="text-amber-400">→</span>}
          </span>
        ))}
      </div>

      {overdue.length === 0 && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-600">
          {t("es_none")}
        </div>
      )}

      <div className="mt-6 space-y-4">
        {overdue.map((c) => {
          const level = c.escalationLevel || 0;
          const atTop = level >= LEVELS.length - 1;
          return (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link to={`/track?id=${c.id}`} className="text-sm text-blue-600 hover:underline">
                    {c.id}
                  </Link>
                  <h2 className="font-bold text-slate-800 font-sans">{tc(c.title)}</h2>
                  <p className="text-sm text-slate-500">
                    {tc(c.location)} · {tv("dept_", c.department)}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${priorityColor[c.priority]}`}>
                  {tv("prio_", c.priority)}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <SlaCountdown dueAt={c.dueAt} stopped={false} />
                <span className="text-slate-600">
                  {t("es_status")} {t("stage_" + c.stage)}
                </span>
                <span className="text-slate-600">
                  {t("es_with")} <span className="font-semibold">{levelName(level)}</span>
                </span>
                {c.reports > 1 && (
                  <span className="px-2.5 py-1 rounded-full text-xs bg-indigo-100 text-indigo-700">
                    {t("es_affected", { n: c.reports })}
                  </span>
                )}
              </div>

              <div className="mt-4">
                {atTop ? (
                  <span className="text-sm text-red-700 font-semibold">{t("es_top")}</span>
                ) : (
                  <button
                    onClick={() => escalate(c)}
                    className="bg-red-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-red-800 transition min-h-11"
                  >
                    {t("es_btn", { name: levelName(level + 1) })}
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