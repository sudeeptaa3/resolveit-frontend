import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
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
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

const stageColor = [
  "bg-slate-100 text-slate-700",
  "bg-purple-100 text-purple-700",
  "bg-blue-100 text-blue-700",
  "bg-orange-100 text-orange-700",
  "bg-green-100 text-green-700",
];

const priorityOrder = { High: 0, Medium: 1, Low: 2 };

const inputClass =
  "border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function Dashboard() {
  const { user } = useAuth();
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
    { label: "Total", value: complaints.length, color: "text-slate-800" },
    { label: "In progress", value: complaints.filter((c) => c.stage <= 2).length, color: "text-blue-600" },
    { label: "Overdue", value: complaints.filter(isOverdue).length, color: "text-red-600" },
    { label: "Awaiting citizen", value: complaints.filter((c) => c.stage === 3).length, color: "text-orange-600" },
  ];

  const visible = complaints
    .filter((c) => {
      const text = (c.id + c.title + c.location).toLowerCase();
      return (
        text.includes(search.toLowerCase()) &&
        (stageFilter === "all" || c.stage === Number(stageFilter)) &&
        (priorityFilter === "all" || c.priority === priorityFilter) &&
        (deptFilter === "all" || c.department === deptFilter)
      );
    })
    .sort(
      (a, b) =>
        priorityOrder[a.priority] - priorityOrder[b.priority] || b.reports - a.reports
    );

  const openEditor = (c) => {
    setEditing(c);
    setNewStage(Math.min(c.stage, 3));
    setNewDept(c.department);
    setNote("");
  };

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
      <h1 className="text-3xl font-bold text-slate-800">
        {isAdmin ? "Admin Dashboard" : "Officer Dashboard"}
      </h1>
      <p className="mt-1 text-slate-600">
        Welcome, {user.name}.{" "}
        {isAdmin ? "You can see all departments." : `Showing ${user.department} complaints only.`}
      </p>

      <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-white rounded-xl shadow-sm p-4 flex flex-wrap gap-3">
        <input
          className={`${inputClass} flex-1 min-w-48`}
          placeholder="Search by ID, title or location"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {isAdmin && (
          <select className={inputClass} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="all">All departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        )}
        <select className={inputClass} value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {STAGES.map((s, i) => (
            <option key={s} value={i}>{s}</option>
          ))}
        </select>
        <select className={inputClass} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">All priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="mt-4 bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Complaint</th>
              {isAdmin && <th className="px-4 py-3">Department</th>}
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Reports</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">SLA</th>
              <th className="px-4 py-3">Action</th>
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
                  <p className="font-medium text-slate-800">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.location}</p>
                </td>
                {isAdmin && (
                  <td className="px-4 py-3 text-slate-600">
                    <p>{c.department}</p>
                    <p className="text-xs text-slate-400">{c.officer}</p>
                  </td>
                )}
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColor[c.priority]}`}>
                    {c.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {c.reports > 1 ? (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                      {c.reports} people
                    </span>
                  ) : (
                    <span className="text-slate-400">1</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${stageColor[c.stage]}`}>
                    {STAGES[c.stage]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <SlaCountdown dueAt={c.dueAt} stopped={c.stage >= 3} />
                </td>
                <td className="px-4 py-3">
                  {c.stage < 4 ? (
                    <button onClick={() => openEditor(c)} className="text-blue-600 hover:underline">
                      {isAdmin ? "Manage" : "Update"}
                    </button>
                  ) : (
                    <span className="text-slate-400">Closed</span>
                  )}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 8 : 7} className="px-4 py-8 text-center text-slate-500">
                  No complaints match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold text-slate-800">
              {isAdmin ? "Manage" : "Update"} {editing.id}
            </h2>
            <p className="text-sm text-slate-500">{editing.title}</p>

            {isAdmin && (
              <>
                <label className="block mt-4 text-sm font-medium text-slate-700 mb-1">Department</label>
                <select
                  className={`${inputClass} w-full`}
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {newDept !== editing.department && (
                  <p className="mt-1 text-xs text-orange-600">
                    This moves the complaint to another department and clears the assigned officer.
                  </p>
                )}
              </>
            )}

            <label className="block mt-4 text-sm font-medium text-slate-700 mb-1">New status</label>
            <select
              className={`${inputClass} w-full`}
              value={newStage}
              onChange={(e) => setNewStage(Number(e.target.value))}
            >
              {STAGES.slice(0, 4).map((s, i) => (
                <option key={s} value={i}>{s}</option>
              ))}
            </select>
            {newStage === 3 && (
              <p className="mt-1 text-xs text-orange-600">
                The citizen will be asked to confirm before this is closed.
              </p>
            )}

            <label className="block mt-4 text-sm font-medium text-slate-700 mb-1">Note for the citizen</label>
            <textarea
              rows={3}
              className={`${inputClass} w-full`}
              placeholder="What was done?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={saveUpdate}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
