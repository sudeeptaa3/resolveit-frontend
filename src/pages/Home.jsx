import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";

export default function Home() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const [complaintId, setComplaintId] = useState("");
  const navigate = useNavigate();
  const isAdmin = user && user.role === "admin";

  const numerals = lang === "ta" ? ["௧", "௨", "௩"] : ["1", "2", "3"];
  const accents = ["border-t-blue-600", "border-t-amber-400", "border-t-green-600"];
  const steps = [
    { title: t("step1_title"), text: t("step1_text") },
    { title: t("step2_title"), text: t("step2_text") },
    { title: t("step3_title"), text: t("step3_text") },
  ];

  const handleTrack = (e) => {
    e.preventDefault();
    if (complaintId.trim()) navigate(`/track?id=${complaintId.trim()}`);
  };

  return (
    <div>
      <div className="dots border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-16 flex flex-wrap items-center gap-12">
          <div className="flex-1 basis-[28rem]">
            <p className="mb-3 text-sm font-semibold tracking-wide text-green-600">{t("eyebrow")}</p>
            <h1 className="text-4xl md:text-5xl font-bold leading-[1.45] text-blue-600">
              {t("hero1")}
              <br />
              <span className="text-green-600">{t("hero2")}</span>
            </h1>
            <p className="mt-5 text-lg leading-loose text-slate-600 max-w-xl">{t("heroText")}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              {!isAdmin && (
                <Link
                  to="/file"
                  className="bg-blue-600 text-white px-8 py-3.5 rounded-full font-semibold shadow-lg shadow-blue-600/25 hover:bg-blue-700 hover:-translate-y-0.5 transition"
                >
                  {t("btn_file")}
                </Link>
              )}
              <Link
                to="/track"
                className="bg-white text-blue-600 border-[1.5px] border-blue-600 px-8 py-3.5 rounded-full font-semibold hover:bg-blue-50 hover:-translate-y-0.5 transition"
              >
                {t("btn_track")}
              </Link>
            </div>
          </div>

          <div className="flex-none mx-auto">
            <div className="bg-white border border-slate-200 rounded-[28px] p-7 shadow-xl shadow-blue-600/10">
              <svg width="250" height="250" viewBox="0 0 240 240" aria-hidden="true">
                <g fill="#E0A526">
                  <circle cx="120" cy="40" r="4" /><circle cx="80" cy="80" r="4" /><circle cx="120" cy="80" r="4" />
                  <circle cx="160" cy="80" r="4" /><circle cx="40" cy="120" r="4" /><circle cx="80" cy="120" r="4" />
                  <circle cx="120" cy="120" r="4" /><circle cx="160" cy="120" r="4" /><circle cx="200" cy="120" r="4" />
                  <circle cx="80" cy="160" r="4" /><circle cx="120" cy="160" r="4" /><circle cx="160" cy="160" r="4" />
                  <circle cx="120" cy="200" r="4" />
                </g>
                <g fill="none" stroke="#7A1F3D" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M120 14 C158 52 192 82 226 120 C192 158 158 188 120 226 C82 188 48 158 14 120 C48 82 82 52 120 14 Z" />
                  <circle cx="100" cy="100" r="24" /><circle cx="140" cy="100" r="24" />
                  <circle cx="100" cy="140" r="24" /><circle cx="140" cy="140" r="24" />
                </g>
                <circle cx="120" cy="120" r="9" fill="#1F5C4A" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-14">
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-800">{t("already")}</h2>
          <form onSubmit={handleTrack} className="flex gap-2.5 flex-1 basis-[26rem] max-w-xl">
            <input
              value={complaintId}
              onChange={(e) => setComplaintId(e.target.value)}
              placeholder={t("idPlaceholder")}
              aria-label={t("already")}
              className="flex-1 border-[1.5px] border-slate-300 bg-slate-50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button className="bg-green-600 text-white px-7 rounded-xl font-semibold hover:bg-green-700 transition min-h-12">
              {t("trackShort")}
            </button>
          </form>
        </section>
      </div>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-blue-600 text-center">{t("how")}</h2>
        <div
          className="h-2 w-40 mx-auto mt-4 mb-10"
          style={{
            background:
              "repeating-linear-gradient(90deg,#E0A526 0 14px,#7A1F3D 14px 18px,#E0A526 18px 32px,transparent 32px 36px)",
          }}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div
              key={i}
              className={`bg-white border border-slate-200 border-t-[5px] ${accents[i]} rounded-2xl p-7 hover:shadow-lg hover:-translate-y-1 transition`}
            >
              <span className="text-5xl font-bold leading-none text-amber-400 font-['Noto_Serif_Tamil']">
                {numerals[i]}
              </span>
              <h3 className="mt-4 mb-2 text-xl font-semibold text-slate-800">{s.title}</h3>
              <p className="text-slate-600 leading-8">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}