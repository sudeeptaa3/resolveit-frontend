import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import StepIndicator from "../components/StepIndicator";
import { useAuth } from "../auth/AuthContext";
import { useComplaints } from "../store/ComplaintContext";
import { useLanguage } from "../i18n/LanguageContext";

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

export default function FileComplaint() {
  const { user } = useAuth();
  const { t, tv, tc } = useLanguage();
  const { complaints, addComplaint, findSimilar, supportComplaint } = useComplaints();
  const [searchParams] = useSearchParams();

  const qrLocation = searchParams.get("location") || "";
  const qrCategory = categories.includes(searchParams.get("category"))
    ? searchParams.get("category")
    : "";

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(null);
  const [supported, setSupported] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [form, setForm] = useState({
    title: "",
    category: qrCategory,
    description: "",
    location: qrLocation,
    latitude: "",
    longitude: "",
    photo: null,
    anonymous: false,
  });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const reportsLabel = (n) => t(n > 1 ? "reports_many" : "reports_one", { n });

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    update("photo", file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError(t("err_geo_unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update("latitude", pos.coords.latitude.toFixed(5));
        update("longitude", pos.coords.longitude.toFixed(5));
        setError("");
      },
      () => setError(t("err_geo_fail"))
    );
  };

  const next = () => {
    if (step === 1 && (!form.title || !form.category || !form.description)) {
      setError(t("err_step1"));
      return;
    }
    if (step === 2 && !form.location.trim()) {
      setError(t("err_step2"));
      return;
    }
    setError("");
    setStep(step + 1);
  };

  const back = () => {
    setError("");
    setStep(step - 1);
  };

  const submit = () => {
    const created = addComplaint(form, user);
    setSubmitted(created);
  };

  const handleMeToo = (id) => {
    const result = supportComplaint(id, user);
    if (!result.ok) {
      setError(result.error === "Complaint not found." ? t("err_notfound") : t("err_already"));
      return;
    }
    setError("");
    setSupported({ id, reports: result.reports, priority: result.priority });
  };

  const similar = step === 3 ? findSimilar(form) : [];
  const openInCategory =
    step === 3
      ? complaints.filter((c) => c.stage < 4 && c.category === form.category).length
      : 0;

  const cardClass = "bg-white rounded-2xl border border-slate-200 shadow-sm";
  const primaryLink =
    "inline-block mt-6 bg-blue-600 text-white px-7 py-3 rounded-full font-semibold hover:bg-blue-700 transition";

  if (supported) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className={`${cardClass} p-8`}>
          <div className="text-5xl text-amber-400" aria-hidden="true">✦</div>
          <h1 className="mt-4 text-2xl font-bold text-blue-600">{t("thanks_title")}</h1>
          <p className="mt-2 text-slate-600">
            {t("thanks_text", {
              id: supported.id,
              n: supported.reports,
              p: tv("prio_", supported.priority),
            })}
          </p>
          <Link to={`/track?id=${supported.id}`} className={primaryLink}>
            {t("track_id", { id: supported.id })}
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    const code = submitted.anonymous ? submitted.token : submitted.id;
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className={`${cardClass} p-8`}>
          <div className="text-5xl text-green-600" aria-hidden="true">✓</div>
          <h1 className="mt-4 text-2xl font-bold text-blue-600">{t("sub_title")}</h1>

          {submitted.anonymous ? (
            <>
              <p className="mt-2 text-slate-600">{t("sub_anon_text")}</p>
              <p className="mt-4 text-3xl font-bold text-green-600">{submitted.token}</p>
              <p className="mt-3 text-sm text-red-700">{t("sub_anon_warn")}</p>
              <p className="mt-1 text-xs text-slate-500">
                {t("sub_ref")} {submitted.id}
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-slate-600">{t("sub_save")}</p>
              <p className="mt-4 text-3xl font-bold text-green-600">{submitted.id}</p>
            </>
          )}

          <Link to={`/track?id=${code}`} className={primaryLink}>
            {t("sub_track")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-blue-600 mb-2">{t("file_title")}</h1>
      {qrLocation && (
        <p className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          {t("qr_filled")} {qrLocation}
        </p>
      )}
      <div className={`${cardClass} p-6`}>
        <StepIndicator current={step} />

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t("f_title")}</label>
              <input
                className={inputClass}
                placeholder={t("f_title_ph")}
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t("f_category")}</label>
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
              >
                <option value="">{t("f_select_cat")}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{tv("cat_", c)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t("f_desc")}</label>
              <textarea
                rows={4}
                className={inputClass}
                placeholder={t("f_desc_ph")}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t("f_location")}</label>
              <input
                className={inputClass}
                placeholder={t("f_location_ph")}
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />
              <button
                type="button"
                onClick={useMyLocation}
                className="mt-2 text-sm font-medium text-blue-600 hover:underline"
              >
                {t("f_use_loc")}
              </button>
              {form.latitude && (
                <p className="mt-1 text-xs text-slate-500">
                  {t("f_detected")} {form.latitude}, {form.longitude}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">{t("f_photo")}</label>
              <input type="file" accept="image/*" onChange={handlePhoto} className="text-sm" />
              {photoPreview && (
                <img src={photoPreview} alt="" className="mt-3 h-40 rounded-xl object-cover" />
              )}
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.anonymous}
                  onChange={(e) => update("anonymous", e.target.checked)}
                />
                {t("f_anon")}
              </label>
              {form.anonymous && <p className="mt-1 text-xs text-slate-500">{t("f_anon_note")}</p>}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            {similar.length > 0 ? (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="font-semibold text-slate-800">{t("mt_title")}</p>
                <p className="text-sm text-slate-600">{t("mt_desc")}</p>
                <div className="mt-3 space-y-3">
                  {similar.map((c) => (
                    <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-3">
                      <p className="text-xs text-slate-500">{c.id}</p>
                      <p className="font-medium text-slate-800">{tc(c.title)}</p>
                      <p className="text-sm text-slate-500">
                        {tc(c.location)} · {reportsLabel(c.reports)}
                      </p>
                      <button
                        onClick={() => handleMeToo(c.id)}
                        className="mt-2 bg-amber-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-amber-600 min-h-10"
                      >
                        {t("mt_btn")}
                      </button>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-600">{t("mt_notsame")}</p>
              </div>
            ) : (
              <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 text-sm text-slate-600">
                {t("mt_none", { n: openInCategory, cat: tv("cat_", form.category) })}
              </div>
            )}

            <div className="space-y-3 text-slate-700">
              <h2 className="text-lg font-bold text-slate-800">{t("f_review")}</h2>
              <p><span className="font-semibold">{t("f_title")}:</span> {form.title}</p>
              <p><span className="font-semibold">{t("f_category")}:</span> {tv("cat_", form.category)}</p>
              <p><span className="font-semibold">{t("f_desc")}:</span> {form.description}</p>
              <p><span className="font-semibold">{t("f_location")}:</span> {form.location}</p>
              <p>
                <span className="font-semibold">{t("f_anon_label")}:</span>{" "}
                {form.anonymous ? t("yes") : t("no")}
              </p>
              {photoPreview && (
                <img src={photoPreview} alt="" className="h-40 rounded-xl object-cover" />
              )}
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

        <div className="mt-8 flex justify-between">
          {step > 1 ? (
            <button
              onClick={back}
              className="px-6 py-2.5 rounded-full border border-slate-300 hover:bg-slate-100 transition min-h-11"
            >
              {t("btn_back")}
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <button
              onClick={next}
              className="bg-blue-600 text-white px-7 py-2.5 rounded-full font-semibold hover:bg-blue-700 transition min-h-11"
            >
              {t("btn_next")}
            </button>
          ) : (
            <button
              onClick={submit}
              className="bg-green-600 text-white px-7 py-2.5 rounded-full font-semibold hover:bg-green-700 transition min-h-11"
            >
              {t("btn_submit")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}