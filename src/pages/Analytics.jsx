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
import { useLanguage } from "../i18n/LanguageContext";

// slate, purple, maroon, turmeric, neem green
const COLORS = ["#a8957f", "#8b5cf6", "#7a1f3d", "#e0a526", "#1f5c4a"];

const scoreColor = (s) =>
  s >= 75
    ? "bg-green-100 text-green-700"
    : s >= 55
    ? "bg-amber-50 text-amber-600 border border-amber-200"
    : "bg-red-100 text-red-700";

export default function Analytics() {
  const { complaints } = useComplaints();
  const { t, tv } = useLanguage();

  const statusData = STAGES.map((_, i) => ({
    idx: i,
    name: t("stage_" + i),
    value: complaints.filter((c) => c.stage === i).length,
  })).filter((d) => d.value > 0);

  const categoryCounts = {};
  complaints.forEach((c) => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoryCounts).map(([name, count]) => ({
    name: tv("cat_", name),
    count,
  }));

  const trendData = weeklyTrend.map((d) => ({ ...d, day: t("day_" + d.day) }));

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

  const hours = (n) => `${n}${t("u_h")}`;

  const totals = [
    { label: t("an_total"), value: complaints.length, color: "text-slate-800" },
    { label: t("an_overdue"), value: overdueCount, color: "text-red-700" },
    {
      label: t("an_avgres"),
      value: hours(Math.round(departmentStats.reduce((a, d) => a + d.avgHours, 0) / departmentStats.length)),
      color: "text-blue-600",
    },
    {
      label: t("an_avgsat"),
      value: (departmentStats.reduce((a, d) => a + d.satisfaction, 0) / departmentStats.length).toFixed(1) + " / 5",
      color: "text-green-600",
    },
  ];

  const card = "bg-white rounded-2xl border border-slate-200 shadow-sm";

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-blue-600">{t("an_title")}</h1>
      <p className="mt-1 text-slate-600">{t("an_sub")}</p>

      <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-4">
        {totals.map((x) => (
          <div key={x.label} className={`${card} p-4`}>
            <p className="text-sm text-slate-500">{x.label}</p>
            <p className={`text-3xl font-bold ${x.color}`}>{x.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-bold text-slate-800">{t("an_scorecards")}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {ranked.map((d, i) => (
          <div key={d.name} className={`${card} p-5`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-800">
                #{i + 1} {tv("dept_", `${d.name} Department`)}
              </h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${scoreColor(d.score)}`}>
                {t("an_score", { s: d.score })}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-600">
              <p>{t("an_res")} <span className="font-semibold">{hours(d.avgHours)}</span></p>
              <p>{t("an_reopen")} <span className="font-semibold">{d.reopenRate}%</span></p>
              <p>{t("an_sat")} <span className="font-semibold">{d.satisfaction} / 5</span></p>
              <p>{t("an_resolved")} <span className="font-semibold">{t("an_of", { a: d.resolved, b: d.total })}</span></p>
              <p className="col-span-2">
                {t("an_open")} <span className="font-semibold text-blue-600">{d.openNow}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className={`${card} p-5`}>
          <h3 className="font-bold text-slate-800 mb-2">{t("an_chart_status")}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={80} label>
                  {statusData.map((d) => (
                    <Cell key={d.idx} fill={COLORS[d.idx]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${card} p-5`}>
          <h3 className="font-bold text-slate-800 mb-2">{t("an_chart_cat")}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#7a1f3d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className={`mt-6 ${card} p-5`}>
        <h3 className="font-bold text-slate-800 mb-2">{t("an_chart_week")}</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="filed" name={t("an_filed")} stroke="#e0a526" strokeWidth={2} />
              <Line type="monotone" dataKey="resolved" name={t("an_resolved_line")} stroke="#1f5c4a" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}