import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useLanguage } from "../i18n/LanguageContext";

// The English values go into the link, so the form can match them
const categories = [
  "Water Supply",
  "Electricity",
  "Roads & Potholes",
  "Garbage & Sanitation",
  "Streetlight",
  "Other",
];

const inputClass =
  "w-full border-[1.5px] border-slate-300 bg-slate-50 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-600";

export default function QrGenerator() {
  const { t, tv } = useLanguage();
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");

  const params = new URLSearchParams();
  if (location.trim()) params.set("location", location.trim());
  if (category) params.set("category", category);
  const link = `${window.location.origin}/file?${params.toString()}`;
  const ready = location.trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-blue-600 print:hidden">{t("qr_title")}</h1>
      <p className="mt-1 text-slate-600 print:hidden">{t("qr_sub")}</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 print:hidden">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">{t("qr_loc")}</label>
            <input
              className={inputClass}
              placeholder={t("qr_loc_ph")}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">{t("qr_cat")}</label>
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">{t("qr_cat_any")}</option>
              {categories.map((c) => (
                <option key={c} value={c}>{tv("cat_", c)}</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-500 break-all">
            {t("qr_link")} {ready ? link : t("qr_enter")}
          </p>
          <p className="text-xs text-slate-500">{t("qr_note")}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center text-center">
          {ready ? (
            <>
              <p className="text-lg font-bold text-slate-800">{t("qr_poster1")}</p>
              <p className="text-sm text-slate-500 mb-4">{t("qr_poster2")}</p>
              <QRCodeSVG value={link} size={200} fgColor="#7a1f3d" />
              <p className="mt-4 font-semibold text-slate-700">{location}</p>
              <button
                onClick={() => window.print()}
                className="mt-4 bg-blue-600 text-white px-6 py-2.5 rounded-full font-semibold hover:bg-blue-700 transition min-h-11 print:hidden"
              >
                {t("qr_print")}
              </button>
            </>
          ) : (
            <p className="text-slate-500">{t("qr_empty")}</p>
          )}
        </div>
      </div>
    </div>
  );
}