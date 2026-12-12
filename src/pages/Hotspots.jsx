import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Link } from "react-router-dom";
import { useComplaints } from "../store/ComplaintContext";
import { STAGES } from "../data/mockComplaints";
import { coordsFor, CHENNAI_CENTER } from "../data/locations";

const priorityHex = { High: "#dc2626", Medium: "#eab308", Low: "#16a34a" };

export default function Hotspots() {
  const { complaints } = useComplaints();

  const active = complaints.filter((c) => c.stage < 4);
  const mapped = active
    .map((c) => ({ ...c, pos: coordsFor(c) }))
    .filter((c) => c.pos);
  const unmapped = active.length - mapped.length;

  const ranking = [...mapped].sort((a, b) => b.reports - a.reports).slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800">Hotspot Map</h1>
      <p className="mt-1 text-slate-600">
        Open complaints by location. Bigger circles mean more people reported the same issue.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-2">
          <MapContainer
            center={CHENNAI_CENTER}
            zoom={11}
            style={{ height: "480px", width: "100%", borderRadius: "0.75rem" }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {mapped.map((c) => (
              <CircleMarker
                key={c.id}
                center={c.pos}
                radius={10 + Math.min(c.reports, 20) * 1.5}
                pathOptions={{
                  color: priorityHex[c.priority],
                  fillColor: priorityHex[c.priority],
                  fillOpacity: 0.45,
                }}
              >
                <Popup>
                  <p className="font-semibold">{c.title}</p>
                  <p>{c.location}</p>
                  <p>
                    {c.priority} priority, {c.reports} report{c.reports > 1 ? "s" : ""}
                  </p>
                  <p>Status: {STAGES[c.stage]}</p>
                  <Link to={`/track?id=${c.id}`}>View {c.id}</Link>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>

          <div className="flex flex-wrap gap-4 px-3 py-3 text-sm text-slate-600">
            <span><span className="inline-block w-3 h-3 rounded-full bg-red-600 mr-1" />High</span>
            <span><span className="inline-block w-3 h-3 rounded-full bg-yellow-500 mr-1" />Medium</span>
            <span><span className="inline-block w-3 h-3 rounded-full bg-green-600 mr-1" />Low</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-semibold text-slate-800">Top hotspots</h2>
          <ol className="mt-3 space-y-3">
            {ranking.map((c, i) => (
              <li key={c.id} className="flex gap-3">
                <span className="text-slate-400 font-semibold">{i + 1}</span>
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {c.location} · {c.reports} report{c.reports > 1 ? "s" : ""}
                  </p>
                </div>
              </li>
            ))}
            {ranking.length === 0 && (
              <p className="text-sm text-slate-500">No open complaints with a location.</p>
            )}
          </ol>
          {unmapped > 0 && (
            <p className="mt-4 text-xs text-slate-500">
              {unmapped} open complaint{unmapped > 1 ? "s have" : " has"} no GPS location and is not shown.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}