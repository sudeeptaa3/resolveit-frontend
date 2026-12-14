import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const langButton = (code, label) => (
    <button
      onClick={() => setLang(code)}
      className={`px-3.5 py-1.5 text-sm rounded-full transition min-h-9 ${
        lang === code ? "bg-blue-600 text-white" : "text-slate-600 hover:text-blue-600"
      }`}
    >
      {label}
    </button>
  );

  const link = "hover:text-blue-600 transition font-medium";

  return (
    <nav className="sticky top-0 z-40 bg-slate-50/90 backdrop-blur print:hidden">
      <div className="kasavu" />
      <div className="border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-y-3">
          <Link to="/" className="flex items-center gap-2.5 text-2xl font-bold text-blue-600 font-['Playfair_Display']">
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
              <circle cx="15" cy="15" r="13" fill="none" stroke="#E0A526" strokeWidth="2" />
              <circle cx="15" cy="15" r="4" fill="#7A1F3D" />
              <circle cx="15" cy="5" r="2" fill="#E0A526" />
              <circle cx="15" cy="25" r="2" fill="#E0A526" />
              <circle cx="5" cy="15" r="2" fill="#E0A526" />
              <circle cx="25" cy="15" r="2" fill="#E0A526" />
            </svg>
            Resolve It
          </Link>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-slate-700">
            {(!user || user.role !== "admin") && (
              <Link to="/file" className={link}>{t("nav_file")}</Link>
            )}
            <Link to="/track" className={link}>{t("nav_track")}</Link>

            {user && user.role === "citizen" && (
              <Link to="/my-complaints" className={link}>{t("nav_my")}</Link>
            )}

            {user && user.role !== "citizen" && (
              <>
                <Link to="/dashboard" className={link}>{t("nav_dashboard")}</Link>
                <Link to="/hotspots" className={link}>{t("nav_hotspots")}</Link>
              </>
            )}

            {user && user.role === "admin" && (
              <>
                <Link to="/escalations" className={link}>{t("nav_escalations")}</Link>
                <Link to="/analytics" className={link}>{t("nav_analytics")}</Link>
                <Link to="/qr" className={link}>{t("nav_qr")}</Link>
              </>
            )}

            <div className="flex items-center rounded-full border border-blue-600/30 bg-white p-0.5">
              {langButton("en", "EN")}
              {langButton("ta", "தமிழ்")}
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm">
                  {user.name} <span className="text-slate-500">({t("role_" + user.role)})</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="border border-slate-300 px-5 py-2 rounded-full hover:bg-slate-100 transition min-h-11"
                >
                  {t("nav_logout")}
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-green-600 text-white px-6 py-2.5 rounded-full hover:bg-green-700 transition min-h-11 inline-flex items-center"
              >
                {t("nav_login")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}