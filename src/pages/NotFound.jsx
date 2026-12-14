import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-6xl font-bold text-amber-400 font-['Playfair_Display']">404</p>
      <h1 className="mt-4 text-2xl font-bold text-blue-600">{t("nf_title")}</h1>
      <p className="mt-2 text-slate-600">{t("nf_text")}</p>
      <Link
        to="/"
        className="inline-block mt-6 bg-blue-600 text-white px-7 py-3 rounded-full font-semibold hover:bg-blue-700 transition"
      >
        {t("nf_home")}
      </Link>
    </div>
  );
}