import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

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

export default function QrGenerator() {
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");

  const params = new URLSearchParams();
  if (location.trim()) params.set("location", location.trim());
  if (category) params.set("category", category);
  const link = `${window.location.origin}/file?${params.toString()}`;
  const ready = location.trim().length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800 print:hidden">QR Code Generator</h1>
      <p className="mt-1 text-slate-600 print:hidden">
        Print a QR code and stick it at a physical spot, like a bus stop or a hostel wall.
        Scanning it opens the complaint form with the location already filled in.
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4 print:hidden">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location name</label>
            <input
              className={inputClass}
              placeholder="e.g. Hostel Block A, 2nd floor toilet"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category (optional)
            </label>
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Let the citizen choose</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-500 break-all">Link: {ready ? link : "enter a location first"}</p>
          <p className="text-xs text-slate-500">
            While you test on localhost, the code only works on this computer. After you deploy
            the site, generate the codes again so they point to the live address.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col items-center justify-center text-center">
          {ready ? (
            <>
              <p className="text-lg font-semibold text-slate-800">Facing a problem here?</p>
              <p className="text-sm text-slate-500 mb-4">Scan to report it with Resolve It</p>
              <QRCodeSVG value={link} size={200} />
              <p className="mt-4 font-medium text-slate-700">{location}</p>
              <button
                onClick={() => window.print()}
                className="mt-4 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 print:hidden"
              >
                Print this poster
              </button>
            </>
          ) : (
            <p className="text-slate-400">Your QR code will appear here.</p>
          )}
        </div>
      </div>
    </div>
  );
}