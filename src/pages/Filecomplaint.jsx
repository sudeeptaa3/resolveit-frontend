import { useState } from "react";
import { Link } from "react-router-dom";
import StepIndicator from "../components/StepIndicator";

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
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    location: "",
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
    // Fake ID for now. Later this will be a POST request to Spring Boot.
    const id = "RI-" + Math.floor(1000 + Math.random() * 9000);
    console.log("Complaint submitted:", { id, ...form });
    setSubmittedId(id);
  };

  // Success screen
  if (submittedId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="text-5xl">✅</div>
          <h1 className="mt-4 text-2xl font-bold text-slate-800">Complaint submitted</h1>
          <p className="mt-2 text-slate-600">Save your complaint ID to track progress:</p>
          <p className="mt-4 text-3xl font-bold text-blue-600">{submittedId}</p>
          <Link
            to={`/track?id=${submittedId}`}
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
      <h1 className="text-3xl font-bold text-slate-800 mb-6">File a Complaint</h1>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <StepIndicator current={step} />

        {/* STEP 1: Details */}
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

        {/* STEP 2: Location & Photo */}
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
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.anonymous}
                onChange={(e) => update("anonymous", e.target.checked)}
              />
              Submit anonymously
            </label>
          </div>
        )}

        {/* STEP 3: Review */}
        {step === 3 && (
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
        )}

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {/* Buttons */}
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