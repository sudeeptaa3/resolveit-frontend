import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import StatusTimeline from "../components/StatusTimeline";
import SlaCountdown from "../components/SlaCountdown";
import { STAGES } from "../data/mockComplaints";
import { useComplaints } from "../store/ComplaintContext";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";

const priorityColor = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-amber-50 text-amber-600 border border-amber-200",
  Low: "bg-green-100 text-green-700",
};

export default function TrackComplaint() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("id") || "").trim().toUpperCase();
  const [input, setInput] = useState(query);
  const { user } = useAuth();
  const { t, tv, tc } = useLanguage();
  const { getComplaint, getByToken, updateComplaint } = useComplaints();

  const isToken = query.startsWith("TK-");
  const found = isToken ? getByToken(query) : getComplaint(query);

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
      <h1 className="text-3xl font-bold text-blue-600 mb-6">{t("tr_title")}</h1>

      <form
        onSubmit={handleSearch}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex gap-2.5"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("tr_placeholder")}
          aria-label={t("tr_title")}
          className="flex-1 border-[1.5px] border-slate-300 bg-slate-50 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <button className="bg-green-600 text-white px-6 rounded-xl font-semibold hover:bg-green-700 transition min-h-12">
          {t("trackShort")}
        </button>
      </form>

      {!query && <p className="mt-6 text-slate-600">{t("tr_help")}</p>}

      {query && !found && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6">
          <p className="font-semibold text-slate-800">{t("tr_notfound", { q: query })}</p>
          <p className="mt-1 text-sm text-slate-600">{t("tr_check")}</p>
        </div>
      )}

      {locked && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6">
          <p className="font-semibold text-slate-800">{t("tr_private_title")}</p>
          <p className="mt-1 text-sm text-slate-600">{t("tr_private_text")}</p>
        </div>
      )}

      {complaint && (
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">
                {complaint.id}
                {complaint.anonymous && ` · ${t("tr_anon")}`}
              </p>
              <h2 className="text-xl font-bold text-slate-800">{tc(complaint.title)}</h2>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityColor[complaint.priority]}`}>
              {t("tr_priority", { p: tv("prio_", complaint.priority) })}
            </span>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 text-sm text-slate-600">
            <p><span className="font-semibold">{t("tr_category")}</span> {tv("cat_", complaint.category)}</p>
            <p><span className="font-semibold">{t("tr_location")}</span> {tc(complaint.location)}</p>
            <p><span className="font-semibold">{t("tr_dept")}</span> {tv("dept_", complaint.department)}</p>
            <p><span className="font-semibold">{t("tr_officer")}</span> {tc(tv("off_", complaint.officer))}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <SlaCountdown dueAt={complaint.dueAt} stopped={complaint.stage >= 3} />
            {complaint.reopened > 0 && (
              <span className="text-sm text-amber-600">{t("tr_reopened", { n: complaint.reopened })}</span>
            )}
          </div>

          <hr className="my-6 border-slate-200" />

          <StatusTimeline current={complaint.stage} history={complaint.history} />

          {complaint.stage === 3 && (
            <div className="mt-2 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="font-semibold text-slate-800">{t("tr_confirm_q")}</p>
              <p className="text-sm text-slate-600">{t("tr_confirm_note")}</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  onClick={confirmFixed}
                  className="bg-green-600 text-white px-5 py-2.5 rounded-full font-medium hover:bg-green-700 transition min-h-11"
                >
                  {t("tr_yes")}
                </button>
                <button
                  onClick={reopen}
                  className="bg-white border border-red-300 text-red-700 px-5 py-2.5 rounded-full font-medium hover:bg-red-50 transition min-h-11"
                >
                  {t("tr_no")}
                </button>
              </div>
            </div>
          )}

          {complaint.stage === STAGES.length - 1 && (
            <p className="mt-2 text-green-700 font-semibold">{t("tr_resolved")}</p>
          )}
        </div>
      )}
    </div>
  );
}