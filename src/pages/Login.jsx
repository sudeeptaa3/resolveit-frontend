import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../i18n/LanguageContext";

const inputClass =
  "w-full border border-slate-300 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = login(email, password);
    if (!result.ok) {
      setError("wrongCreds");
      return;
    }
    if (from) {
      navigate(from, { replace: true });
    } else {
      navigate(result.user.role === "citizen" ? "/" : "/dashboard");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
        <h1 className="text-2xl font-bold text-slate-900">{t("welcome")}</h1>
        <p className="text-sm text-slate-500 mt-1">{t("loginSub")}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t("email")}</label>
            <input
              type="email"
              required
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t("password")}</label>
            <input
              type="password"
              required
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-red-600">{t(error)}</p>}

          <button className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-medium hover:bg-blue-700 transition">
            {t("loginBtn")}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600 text-center">
          {t("newHere")}{" "}
          <Link to="/register" className="text-blue-600 font-medium hover:underline">
            {t("createAccount")}
          </Link>
        </p>

        <div className="mt-6 bg-slate-50 rounded-xl p-3 text-xs text-slate-600">
          <p className="font-medium text-slate-700">{t("demoTitle")}</p>
          <p>citizen@demo.com</p>
          <p>officer@demo.com (Electricity), meena@demo.com (Sanitation)</p>
          <p>water@demo.com (Water), roads@demo.com (Roads)</p>
          <p>admin@demo.com</p>
        </div>
      </div>
    </div>
  );
}