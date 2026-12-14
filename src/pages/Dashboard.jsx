import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";
import SlaCountdown from "../components/SlaCountdown";
import { STAGES } from "../data/mockComplaints";
import { useComplaints } from "../store/ComplaintContext";

const departments = [
  "Water Department",
  "Electricity Department",
  "Roads Department",
  "Sanitation Department",
  "General Department",
];

const priorityColor = {
  High: "bg-red-100 text-red-700",
  Medium: "bg-amber-50 text-amber-600 border border-amber-200",
  Low: "bg-green-100 text-green-700",
};

const stageColor = [
  "bg-slate-100 text-slate-700",
  "bg-purple-100 text-purple-700",
  "bg-blue-100 text-blue-700",
  "bg-amber-50 text-amber-600 border border-amber-200",
  "bg-green-100 text-green-700",
];

const priorityOrder = { High: 0, Medium: 1, Low: 2 };

const inputClass =
  "border-[1.5px] border-slate-300 bg-slate-50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600";

export default function Dashboard() {
  const { user } = useAuth();
  const { t, tv, tc } = useLanguage();
  const { complaints: allComplaints, updateComplaint } = useComplaints();
  const isAdmin = user.role === "admin";

  // Officers see only their own department. Admins see everything.
  const complaints = isAdmin
    ? allComplaints
    : allComplaints.filter((c) => c.department === user.department);

  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [newStage, setNewStage] = useState(0);
  const [newDept, setNewDept] = useState("");
  const [note, setNote] = useState("");

  const now = Date.now();
  const isOverdue = (c) => c.stage < 3 && new Date(c.dueAt).getTime() < now;

  const stats = [
    { label: t("d_total"), value: complaints.length, color: "text-slate-800" },
    { label: t("d_progress"), value: complaints.filter((c) => c.stage <= 2).length, color: "text-blue-600" },
    { label: t("d_overdue"), value: complaints.filter(isOverdue).length, color: "text-red-700" },
    { label: t("d_awaiting"), value: complaints.filter((c) => c.stage === 3).length, color: "text-amber-600" },
  ];

  // Search works on both the English text and the Tamil text
  const visible = complaints
    .filter((c) => {
      const text = (
        c.id + c.title + c.location + tc(c.title) + tc(c.location)
      ).toLowerCase();
      return (
        text.includes(search.toLowerCase()) &&
        (stageFilter === "all" || c.stage === Number(stageFilter)) &&
        (priorityFilter === "all" || c.priority === priorityFilter) &&
        (deptFilter === "all" || c.department === deptFilter)
      );
    })
    .sort(
      (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority] || b.reports - a.reports
    );

  const openEditor = (c) => {
    setEditing(c);
    setNewStage(Math.min(c.stage, 3));
    setNewDept(c.department);
    setNote("");
  };

  // Notes are stored in English and translated when shown
  const saveUpdate = () => {
    const deptChanged = isAdmin && newDept !== editing.department;
    const baseNote = note.trim() || `Status changed to ${STAGES[newStage]}`;
    const fullNote = deptChanged ? `Reassigned to ${newDept}. ${baseNote}` : baseNote;

    const changes = { stage: newStage };
    if (deptChanged) {
      changes.department = newDept;
      changes.officer = "Unassigned";
    }
    updateComplaint(editing.id, changes, { stage: newStage, note: fullNote });
    setEditing(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-blue-600">
        {isAdmin ? t("d_admin") : t("d_officer")}
      </h1>
      <p className="mt-1 text-slate-600">
        {t("d_welcome", { name: tc(user.name) })}{" "}
        {isAdmin ? t("d_all") : t("d_only", { d: tv("dept_", user.department) })}
      </p>

      <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap gap-3">
        <input
          className={`${inputClass} flex-1 min-w-48`}
          placeholder={t("d_search")}
          aria-label={t("d_search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {isAdmin && (
          <select className={inputClass} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="all">{t("d_all_depts")}</option>
            {departments.map((d) => (
              <option key={d} value={d}>{tv("dept_", d)}</option>
            ))}
          </select>
        )}
        <select className={inputClass} value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
          <option value="all">{t("d_all_status")}</option>
          {STAGES.map((_, i) => (
            <option key={i} value={i}>{t("stage_" + i)}</option>
          ))}
        </select>
        <select className={inputClass} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">{t("d_all_prio")}</option>
          {["High", "Medium", "Low"].map((p) => (
            <option key={p} value={p}>{tv("prio_", p)}</option>
          ))}
        </select>
      </div>

      <div className="mt-4 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">{t("th_id")}</th>
              <th className="px-4 py-3">{t("th_complaint")}</th>
              {isAdmin && <th className="px-4 py-3">{t("th_dept")}</th>}
              <th className="px-4 py-3">{t("th_priority")}</th>
              <th className="px-4 py-3">{t("th_reports")}</th>
              <th className="px-4 py-3">{t("th_status")}</th>
              <th className="px-4 py-3">{t("th_sla")}</th>
              <th className="px-4 py-3">{t("th_action")}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">
                  <Link to={`/track?id=${c.id}`} className="text-blue-600 hover:underline">
                    {c.id}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{tc(c.title)}</p>
                  <p className="text-xs text-slate-500">{tc(c.location)}</p>
                </td>
                {isAdmin && (
                  <td className="px-4 py-3 text-slate-600">
                    <p>{tv("dept_", c.department)}</p>
                    <p className="text-xs text-slate-500">{tc(tv("off_", c.officer))}</p>
                  </td>
                )}
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${priorityColor[c.priority]}`}>
                    {tv("prio_", c.priority)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {c.reports > 1 ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                      {t("d_people", { n: c.reports })}
                    </span>
                  ) : (
                    <span className="text-slate-500">1</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${stageColor[c.stage]}`}>
                    {t("stage_" + c.stage)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <SlaCountdown dueAt={c.dueAt} stopped={c.stage >= 3} />
                </td>
                <td className="px-4 py-3">
                  {c.stage < 4 ? (
                    <button onClick={() => openEditor(c)} className="text-blue-600 font-medium hover:underline">
                      {isAdmin ? t("d_manage") : t("d_update")}
                    </button>
                  ) : (
                    <span className="text-slate-500">{t("d_closed")}</span>
                  )}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 8 : 7} className="px-4 py-8 text-center text-slate-500">
                  {t("d_nomatch")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
          <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-slate-800">
              {t(isAdmin ? "m_manage" : "m_update", { id: editing.id })}
            </h2>
            <p className="text-sm text-slate-500">{tc(editing.title)}</p>

            {isAdmin && (
              <>
                <label className="block mt-4 text-sm font-semibold text-slate-700 mb-1">{t("m_dept")}</label>
                <select
                  className={`${inputClass} w-full`}
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{tv("dept_", d)}</option>
                  ))}
                </select>
                {newDept !== editing.department && (
                  <p className="mt-1 text-xs text-amber-600">{t("m_dept_warn")}</p>
                )}
              </>
            )}

            <label className="block mt-4 text-sm font-semibold text-slate-700 mb-1">{t("m_status")}</label>
            <select
              className={`${inputClass} w-full`}
              value={newStage}
              onChange={(e) => setNewStage(Number(e.target.value))}
            >
              {[0, 1, 2, 3].map((i) => (
                <option key={i} value={i}>{t("stage_" + i)}</option>
              ))}
            </select>
            {newStage === 3 && <p className="mt-1 text-xs text-amber-600">{t("m_fixed_warn")}</p>}

            <label className="block mt-4 text-sm font-semibold text-slate-700 mb-1">{t("m_note")}</label>
            <textarea
              rows={3}
              className={`${inputClass} w-full`}
              placeholder={t("m_note_ph")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setEditing(null)}
                className="px-5 py-2 rounded-full border border-slate-300 hover:bg-slate-100 transition min-h-11"
              >
                {t("m_cancel")}
              </button>
              <button
                onClick={saveUpdate}
                className="px-5 py-2 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700 transition min-h-11"
              >
                {t("m_save")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}