import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { STAGES } from "../data/mockComplaints";
import { departmentStats, weeklyTrend } from "../data/analyticsData";
import { useComplaints } from "../store/ComplaintContext";

const COLORS = ["#94a3b8", "#a855f7", "#3b82f6", "#f97316", "#22c55e"];

const scoreColor = (s) =>
  s >= 75 ? "bg-green-100 text-green-700" : s >= 55 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700";

export default function Analytics() {
  const { complaints } = useComplaints();

  const statusData = STAGES.map((name, i) => ({
    name,
    value: complaints.filter((c) => c.stage === i).length,
  })).filter((d) => d.value > 0);

  const categoryCounts = {};
  complaints.forEach((c) => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryCounts).map(([name, count]) => ({ name, count }));

  const overdueCount = complaints.filter(
    (c) => c.stage < 3 && new Date(c.dueAt).getTime() < Date.now()
  ).length;

  const ranked = departmentStats
    .map((d) => {
      const speed = Math.max(0, 100 - d.avgHours * 1.5);
      const quality = 100 - d.reopenRate * 3;
      const happy = (d.satisfaction / 5) * 100;
      const openNow = complaints.filter(
        (c) => c.department === `${d.name} Department` && c.stage < 4
      ).length;
      return { ...d, openNow, score: Math.round(speed * 0.35 + quality * 0.3 + happy * 0.35) };
    })
    .sort((a, b) => b.score - a.score);

  const totals = [
    { label: "Total complaints", value: complaints.length, color: "text-slate-800" },
    { label: "Overdue now", value: overdueCount, color: "text-red-600" },
    {
      label: "Avg resolution",
      value: Math.round(departmentStats.reduce((a, d) => a + d.avgHours, 0) / departmentStats.length) + "h",
      color: "text-blue-600",
    },
    {
      label: "Avg satisfaction",
      value: (departmentStats.reduce((a, d) => a + d.satisfaction, 0) / departmentStats.length).toFixed(1) + " / 5",
      color: "text-green-600",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800">Analytics</h1>
      <p className="mt-1 text-slate-600">How departments are performing.</p>

      <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-4">
        {totals.map((t) => (
          <div key={t.label} className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-slate-500">{t.label}</p>
            <p className={`text-3xl font-bold ${t.color}`}>{t.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-semibold text-slate-800">Department scorecards</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {ranked.map((d, i) => (
          <div key={d.name} className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">
                #{i + 1} {d.name}
              </h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${scoreColor(d.score)}`}>
                Score {d.score}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600">
              <p>Avg resolution: <span className="font-medium">{d.avgHours}h</span></p>
              <p>Reopen rate: <span className="font-medium">{d.reopenRate}%</span></p>
              <p>Satisfaction: <span className="font-medium">{d.satisfaction} / 5</span></p>
              <p>Resolved: <span className="font-medium">{d.resolved} of {d.total}</span></p>
              <p className="col-span-2">
                Open right now: <span className="font-medium text-blue-600">{d.openNow}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 mb-2">Complaints by status</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={80} label>
                  {statusData.map((d) => (
                    <Cell key={d.name} fill={COLORS[STAGES.indexOf(d.name)]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold text-slate-800 mb-2">Complaints by category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-xl shadow-sm p-5">
        <h3 className="font-semibold text-slate-800 mb-2">This week: filed vs resolved (sample data)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="filed" stroke="#f97316" strokeWidth={2} />
              <Line type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}