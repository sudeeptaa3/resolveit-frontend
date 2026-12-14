import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function Register() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password.length < 4) {
      setError("pwShort");
      return;
    }
    if (form.password !== form.confirm) {
      setError("pwMismatch");
      return;
    }
    const result = register(form.name, form.email, form.password);
    if (!result.ok) {
      setError("emailExists");
      return;
    }
    navigate("/");
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        <h1 className="text-2xl font-bold text-slate-900">{t("registerTitle")}</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t("fullName")}</label>
            <input required className={inputClass} value={form.name}
              onChange={(e) => update("name", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t("email")}</label>
            <input type="email" required className={inputClass} value={form.email}
              onChange={(e) => update("email", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t("password")}</label>
            <input type="password" required className={inputClass} value={form.password}
              onChange={(e) => update("password", e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t("confirmPassword")}</label>
            <input type="password" required className={inputClass} value={form.confirm}
              onChange={(e) => update("confirm", e.target.value)} />
          </div>

          {error && <p className="text-sm text-red-600">{t(error)}</p>}

          <button className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-medium hover:bg-blue-700 transition">
            {t("registerBtn")}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600 text-center">
          {t("haveAccount")}{" "}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">{t("loginBtn")}</Link>
        </p>
      </div>
    </div>
  );
}