const hoursFromNow = (h) => new Date(Date.now() + h * 3600000).toISOString();
const hoursAgo = (h) => new Date(Date.now() - h * 3600000).toISOString();

export const extraComplaints = [
  {
    id: "RI-1027",
    title: "Water pipe leaking on main road",
    category: "Water Supply",
    priority: "High",
    location: "Mount Road, Guindy",
    department: "Water Department",
    officer: "R. Kumar",
    stage: 0,
    reopened: 0,
    reports: 14,
    dueAt: hoursFromNow(20),
    history: [{ stage: 0, note: "Complaint received", time: hoursAgo(2) }],
  },
  {
    id: "RI-1028",
    title: "Power cut every evening",
    category: "Electricity",
    priority: "Medium",
    location: "Lake View Colony",
    department: "Electricity Department",
    officer: "R. Kumar",
    stage: 1,
    reopened: 0,
    reports: 5,
    dueAt: hoursAgo(3),
    history: [
      { stage: 0, note: "Complaint received", time: hoursAgo(30) },
      { stage: 1, note: "Assigned to Electricity Department", time: hoursAgo(28) },
    ],
  },
  {
    id: "RI-1029",
    title: "Overflowing drain near school",
    category: "Garbage & Sanitation",
    priority: "High",
    location: "School Road, Tambaram",
    department: "Sanitation Department",
    officer: "S. Meena",
    stage: 2,
    reopened: 1,
    reports: 9,
    dueAt: hoursFromNow(6),
    history: [
      { stage: 0, note: "Complaint received", time: hoursAgo(50) },
      { stage: 2, note: "Reopened after citizen feedback", time: hoursAgo(4) },
    ],
  },
];