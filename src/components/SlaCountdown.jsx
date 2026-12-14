import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";

export default function SlaCountdown({ dueAt, stopped }) {
  const { t } = useLanguage();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (stopped) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [stopped]);

  if (stopped) {
    return <span className="text-sm text-slate-600">{t("sla_stopped")}</span>;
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
      ${overdue ? "bg-red-100 text-red-700" : "bg-amber-50 text-amber-600 border border-amber-200"}`}
    >
      {overdue ? t("sla_over") : t("sla_due")} {h}{t("u_h")} {m}{t("u_m")} {s}{t("u_s")}
    </span>
  );
}