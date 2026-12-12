import { createContext, useContext, useEffect, useState } from "react";
import { mockComplaints } from "../data/mockComplaints";
import { extraComplaints } from "../data/extraData";
import { coordsFor } from "../data/locations";

const ComplaintContext = createContext(null);

const departmentFor = {
  "Water Supply": "Water Department",
  Electricity: "Electricity Department",
  "Roads & Potholes": "Roads Department",
  "Garbage & Sanitation": "Sanitation Department",
  Streetlight: "Electricity Department",
  Other: "General Department",
};

const seed = () =>
  [...Object.values(mockComplaints), ...extraComplaints].map((c) => ({
    reports: 1,
    description: "",
    supporters: [],
    ownerEmail: ["RI-1024", "RI-1025", "RI-1026"].includes(c.id) ? "citizen@demo.com" : null,
    ...c,
  }));

const load = () => {
  try {
    const saved = localStorage.getItem("complaints");
    return saved ? JSON.parse(saved) : seed();
  } catch {
    return seed();
  }
};

const distanceKm = (a, b) => {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};

const STOP_WORDS = ["street", "road", "main", "near", "colony", "opposite", "behind", "not", "working"];
const words = (text) =>
  (text || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.includes(w));

// Secret code for anonymous complaints (no confusing characters like 0/O or 1/I)
const makeToken = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return "TK-" + out;
};

export function ComplaintProvider({ children }) {
  const [complaints, setComplaints] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem("complaints", JSON.stringify(complaints));
    } catch {
      // storage blocked: the app still works, it just won't persist
    }
  }, [complaints]);

  const getComplaint = (id) => complaints.find((c) => c.id === id);
  const getByToken = (token) => complaints.find((c) => c.token && c.token === token);

  const findSimilar = (form) => {
    if (!form.category) return [];
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    const hasGps = !Number.isNaN(lat) && !Number.isNaN(lng);
    const locWords = words(form.location);
    const titleWords = words(form.title);

    const sameCategory = complaints.filter(
      (c) => c.stage < 4 && c.category === form.category
    );

    const strong = sameCategory.filter((c) => {
      const pos = coordsFor(c);
      if (hasGps && pos && distanceKm([lat, lng], pos) <= 0.5) return true;
      const cLoc = words(c.location);
      if (cLoc.some((w) => locWords.includes(w))) return true;
      const cTitle = words(c.title);
      return cTitle.some((w) => titleWords.includes(w));
    });

    if (strong.length > 0) return strong.slice(0, 3);
    return sameCategory.slice(0, 3);
  };

  const addComplaint = (data, user) => {
    const highest = Math.max(1000, ...complaints.map((c) => Number(c.id.replace("RI-", "")) || 0));
    const now = new Date();
    const created = {
      id: "RI-" + (highest + 1),
      title: data.title,
      description: data.description,
      category: data.category,
      priority: "Medium",
      location: data.location,
      latitude: data.latitude,
      longitude: data.longitude,
      anonymous: data.anonymous,
      token: data.anonymous ? makeToken() : null,
      hasPhoto: !!data.photo,
      department: departmentFor[data.category] || "General Department",
      officer: "Unassigned",
      // anonymous complaints are not linked to an account
      ownerEmail: user && !data.anonymous ? user.email : null,
      supporters: [],
      stage: 0,
      reopened: 0,
      reports: 1,
      dueAt: new Date(now.getTime() + 48 * 3600000).toISOString(),
      history: [{ stage: 0, note: "Complaint received", time: now.toISOString() }],
    };
    setComplaints((prev) => [created, ...prev]);
    return created;
  };

  const supportComplaint = (id, user) => {
    const target = complaints.find((c) => c.id === id);
    if (!target) return { ok: false, error: "Complaint not found." };

    const who = user ? user.email : "guest";
    const supporters = target.supporters || [];
    if (user && (target.ownerEmail === user.email || supporters.includes(who))) {
      return { ok: false, error: "You have already reported this issue." };
    }

    const reports = target.reports + 1;
    let priority = target.priority;
    if (reports >= 10) priority = "High";
    else if (reports >= 5 && priority === "Low") priority = "Medium";

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              reports,
              priority,
              supporters: [...supporters, who],
              history: [
                ...c.history,
                {
                  stage: c.stage,
                  note: `Another citizen reported the same issue (${reports} reports)`,
                  time: new Date().toISOString(),
                },
              ],
            }
          : c
      )
    );
    return { ok: true, reports, priority };
  };

  const updateComplaint = (id, changes, entry) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...changes,
              history: entry
                ? [...c.history, { ...entry, time: new Date().toISOString() }]
                : c.history,
            }
          : c
      )
    );
  };

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        getComplaint,
        getByToken,
        addComplaint,
        updateComplaint,
        findSimilar,
        supportComplaint,
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
}

export const useComplaints = () => {
  const ctx = useContext(ComplaintContext);
  if (!ctx) throw new Error("ComplaintProvider is missing in main.jsx");
  return ctx;
};