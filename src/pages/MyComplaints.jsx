import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useComplaints } from "../store/ComplaintContext";
import { useLanguage } from "../i18n/LanguageContext";
import SlaCountdown from "../components/SlaCountdown";

const stageColor = [
  "bg-slate-100 text-slate-700",
  "bg-purple-100 text-purple-700",
  "bg-blue-100 text-blue-700",
  "bg-amber-50 text-amber-600 border border-amber-200",
  "bg-green-100 text-green-700",
];

export default function MyComplaints() {
  const { user } = useAuth();
  const { t, tc } = useLanguage();
  const { complaints } = useComplaints();
  const mine = complaints.filter((c) => c.ownerEmail === user.email);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-blue-600">{t("my_title")}</h1>
        <Link
          to="/file"
          className="bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-blue-700 transition min-h-11 inline-flex items-center"
        >
          {t("my_new")}
        </Link>
      </div>

      {mine.length === 0 && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-600">
          {t("my_empty")}
        </div>
      )}

      <div className="mt-6 space-y-4">
        {mine.map((c) => (
          <Link
            key={c.id}
            to={`/track?id=${c.id}`}
            className="block bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:-translate-y-0.5 transition"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm text-slate-500">{c.id}</p>
                <h2 className="font-bold text-slate-800">{tc(c.title)}</h2>
                <p className="text-sm text-slate-500">{tc(c.location)}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${stageColor[c.stage]}`}>
                {t("stage_" + c.stage)}
              </span>
            </div>
            <div className="mt-3">
              <SlaCountdown dueAt={c.dueAt} stopped={c.stage >= 3} />
              {c.stage === 3 && (
                <span className="ml-3 text-sm font-semibold text-amber-600">{t("my_waiting")}</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}