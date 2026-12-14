import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Link } from "react-router-dom";
import { useComplaints } from "../store/ComplaintContext";
import { useLanguage } from "../i18n/LanguageContext";
import { coordsFor, CHENNAI_CENTER } from "../data/locations";

const priorityHex = { High: "#b91c1c", Medium: "#e0a526", Low: "#1f5c4a" };

export default function Hotspots() {
  const { complaints } = useComplaints();
   
   const { t, tv, tc } = useLanguage();

  const reportsLabel = (n) => t(n > 1 ? "reports_many" : "reports_one", { n });

  const active = complaints.filter((c) => c.stage < 4);
  const mapped = active.map((c) => ({ ...c, pos: coordsFor(c) })).filter((c) => c.pos);
  const unmapped = active.length - mapped.length;
  const ranking = [...mapped].sort((a, b) => b.reports - a.reports).slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-blue-600">{t("hs_title")}</h1>
      <p className="mt-1 text-slate-600">{t("hs_sub")}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-2">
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
                  <p className="font-semibold">{tc(c.title)}</p>
                  <p>{tc(c.location)}</p>
                  <p>
                    {t("hs_pop", { p: tv("prio_", c.priority), r: reportsLabel(c.reports) })}
                  </p>
                  <p>
                    {t("hs_status")} {t("stage_" + c.stage)}
                  </p>
                  <Link to={`/track?id=${c.id}`}>{t("hs_view", { id: c.id })}</Link>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>

          <div className="flex flex-wrap gap-4 px-3 py-3 text-sm text-slate-600">
            <span><span className="inline-block w-3 h-3 rounded-full mr-1.5" style={{ background: priorityHex.High }} />{tv("prio_", "High")}</span>
            <span><span className="inline-block w-3 h-3 rounded-full mr-1.5" style={{ background: priorityHex.Medium }} />{tv("prio_", "Medium")}</span>
            <span><span className="inline-block w-3 h-3 rounded-full mr-1.5" style={{ background: priorityHex.Low }} />{tv("prio_", "Low")}</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <h2 className="text-lg font-bold text-slate-800">{t("hs_top")}</h2>
          <ol className="mt-3 space-y-3">
            {ranking.map((c, i) => (
              <li key={c.id} className="flex gap-3">
                <span className="text-amber-500 font-bold">{i + 1}</span>
                <div>
                 <p className="text-sm font-medium text-slate-800">{tc(c.title)}</p>
                  <p className="text-xs text-slate-500">
                    {tc(c.location)} · {reportsLabel(c.reports)}
                  </p>
                </div>
              </li>
            ))}
            {ranking.length === 0 && <p className="text-sm text-slate-500">{t("hs_none")}</p>}
          </ol>
          {unmapped > 0 && (
            <p className="mt-4 text-xs text-slate-500">{t("hs_unmapped", { n: unmapped })}</p>
          )}
        </div>
      </div>
    </div>
  );
}