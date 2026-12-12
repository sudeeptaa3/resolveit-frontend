import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import StepIndicator from "../components/StepIndicator";
import { useAuth } from "../auth/AuthContext";
import { useComplaints } from "../store/ComplaintContext";

const categories = [
  "Water Supply",
  "Electricity",
  "Roads & Potholes",
  "Garbage & Sanitation",
  "Streetlight",
  "Other",
];

const inputClass =
  "w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function FileComplaint() {
  const { user } = useAuth();
  const { complaints, addComplaint, findSimilar, supportComplaint } = useComplaints();
  const [searchParams] = useSearchParams();

  // Pre-filled when the citizen arrives by scanning a QR code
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

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    update("photo", file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update("latitude", pos.coords.latitude.toFixed(5));
        update("longitude", pos.coords.longitude.toFixed(5));
        setError("");
      },
      () => setError("Could not get your location. Please type it instead.")
    );
  };

  const next = () => {
    if (step === 1 && (!form.title || !form.category || !form.description)) {
      setError("Please fill in the title, category and description.");
      return;
    }
    if (step === 2 && !form.location.trim()) {
      setError("Please enter the location of the problem.");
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
      setError(result.error);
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

  if (supported) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="text-5xl">🤝</div>
          <h1 className="mt-4 text-2xl font-bold text-slate-800">Thanks for adding your voice</h1>
          <p className="mt-2 text-slate-600">
            {supported.id} now has {supported.reports} reports and {supported.priority} priority.
          </p>
          <Link
            to={`/track?id=${supported.id}`}
            className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Track {supported.id}
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    const code = submitted.anonymous ? submitted.token : submitted.id;
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="text-5xl">✅</div>
          <h1 className="mt-4 text-2xl font-bold text-slate-800">Complaint submitted</h1>

          {submitted.anonymous ? (
            <>
              <p className="mt-2 text-slate-600">
                Your complaint is anonymous. Use this secret tracking code to follow it:
              </p>
              <p className="mt-4 text-3xl font-bold text-blue-600">{submitted.token}</p>
              <p className="mt-3 text-sm text-red-600">
                Write this down now. It is shown only once and cannot be recovered.
              </p>
              <p className="mt-1 text-xs text-slate-500">Reference ID: {submitted.id}</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-slate-600">Save your complaint ID to track progress:</p>
              <p className="mt-4 text-3xl font-bold text-blue-600">{submitted.id}</p>
            </>
          )}

          <Link
            to={`/track?id=${code}`}
            className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Track this complaint
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800 mb-2">File a Complaint</h1>
      {qrLocation && (
        <p className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          📍 Location filled in from the QR code: {qrLocation}
        </p>
      )}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <StepIndicator current={step} />

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                className={inputClass}
                placeholder="e.g. Streetlight not working"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select
                className={inputClass}
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={4}
                className={inputClass}
                placeholder="Describe the problem in detail"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
              <input
                className={inputClass}
                placeholder="Street, area or landmark"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />
              <button
                type="button"
                onClick={useMyLocation}
                className="mt-2 text-sm text-blue-600 hover:underline"
              >
                📍 Use my current location
              </button>
              {form.latitude && (
                <p className="mt-1 text-xs text-slate-500">
                  Detected: {form.latitude}, {form.longitude}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Photo (optional)</label>
              <input type="file" accept="image/*" onChange={handlePhoto} className="text-sm" />
              {photoPreview && (
                <img src={photoPreview} alt="Preview" className="mt-3 h-40 rounded-lg object-cover" />
              )}
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.anonymous}
                  onChange={(e) => update("anonymous", e.target.checked)}
                />
                Submit anonymously
              </label>
              {form.anonymous && (
                <p className="mt-1 text-xs text-slate-500">
                  Your name will not be linked to this complaint. You will get a secret code to
                  follow its progress.
                </p>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            {similar.length > 0 ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="font-semibold text-slate-800">Is it one of these?</p>
                <p className="text-sm text-slate-600">
                  Similar issues are already reported nearby. Support one instead of filing a duplicate,
                  so officers see how many people are affected.
                </p>
                <div className="mt-3 space-y-3">
                  {similar.map((c) => (
                    <div key={c.id} className="bg-white rounded-lg border border-slate-200 p-3">
                      <p className="text-xs text-slate-500">{c.id}</p>
                      <p className="font-medium text-slate-800">{c.title}</p>
                      <p className="text-sm text-slate-500">
                        {c.location} · {c.reports} report{c.reports > 1 ? "s" : ""}
                      </p>
                      <button
                        onClick={() => handleMeToo(c.id)}
                        className="mt-2 bg-amber-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-amber-600"
                      >
                        Me too, same issue
                      </button>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  Not the same problem? Just submit your complaint below.
                </p>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-slate-600">
                No similar open complaints found nearby. Checked {openInCategory} open complaint
                {openInCategory === 1 ? "" : "s"} in "{form.category}".
              </div>
            )}

            <div className="space-y-3 text-slate-700">
              <h2 className="text-lg font-semibold text-slate-800">Review your complaint</h2>
              <p><span className="font-medium">Title:</span> {form.title}</p>
              <p><span className="font-medium">Category:</span> {form.category}</p>
              <p><span className="font-medium">Description:</span> {form.description}</p>
              <p><span className="font-medium">Location:</span> {form.location}</p>
              <p><span className="font-medium">Anonymous:</span> {form.anonymous ? "Yes" : "No"}</p>
              {photoPreview && (
                <img src={photoPreview} alt="Attached" className="h-40 rounded-lg object-cover" />
              )}
            </div>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-8 flex justify-between">
          {step > 1 ? (
            <button onClick={back} className="px-5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50">
              Back
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <button onClick={next} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Next
            </button>
          ) : (
            <button onClick={submit} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">
              Submit Complaint
            </button>
          )}
        </div>
      </div>
    </div>
  );
}