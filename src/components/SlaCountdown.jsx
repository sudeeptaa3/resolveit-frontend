import { useEffect, useState } from "react";

export default function SlaCountdown({ dueAt, stopped }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (stopped) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [stopped]);

  if (stopped) {
    return <span className="text-sm text-slate-500">SLA timer stopped</span>;
  }

  const diff = new Date(dueAt).getTime() - now;
  const overdue = diff < 0;
  const abs = Math.abs(diff);
  const h = Math.floor(abs / 3600000);
  const m = Math.floor((abs % 3600000) / 60000);
  const s = Math.floor((abs % 60000) / 1000);

  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-sm font-medium
      ${overdue ? "bg-red-100 text-red-700" : "bg-blue-50 text-blue-700"}`}
    >
      {overdue ? "Overdue by " : "Due in "}
      {h}h {m}m {s}s
    </span>
  );
}