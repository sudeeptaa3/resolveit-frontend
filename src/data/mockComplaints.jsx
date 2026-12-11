const hoursFromNow = (h) => new Date(Date.now() + h * 3600000).toISOString();
const hoursAgo = (h) => new Date(Date.now() - h * 3600000).toISOString();

export const STAGES = ["Received", "Assigned", "In Progress", "Fixed", "Verified"];

export const mockComplaints = {
  "RI-1024": {
    id: "RI-1024",
    title: "Streetlight not working on 4th Cross Street",
    category: "Streetlight",
    priority: "High",
    location: "4th Cross Street, Adyar",
    department: "Electricity Department",
    officer: "R. Kumar",
    stage: 2,
    reopened: 0,
    dueAt: hoursFromNow(10),
    history: [
      { stage: 0, note: "Complaint received", time: hoursAgo(20) },
      { stage: 1, note: "Assigned to Electricity Department", time: hoursAgo(18) },
      { stage: 2, note: "Officer is working on the issue", time: hoursAgo(5) },
    ],
  },
  "RI-1025": {
    id: "RI-1025",
    title: "Garbage not collected for 3 days",
    category: "Garbage & Sanitation",
    priority: "Medium",
    location: "Gandhi Road, T. Nagar",
    department: "Sanitation Department",
    officer: "S. Meena",
    stage: 3,
    reopened: 0,
    dueAt: hoursFromNow(4),
    history: [
      { stage: 0, note: "Complaint received", time: hoursAgo(30) },
      { stage: 1, note: "Assigned to Sanitation Department", time: hoursAgo(28) },
      { stage: 2, note: "Cleaning crew sent", time: hoursAgo(10) },
      { stage: 3, note: "Marked as fixed. Waiting for your confirmation", time: hoursAgo(1) },
    ],
  },
  "RI-1026": {
    id: "RI-1026",
    title: "Pothole near bus stop",
    category: "Roads & Potholes",
    priority: "Low",
    location: "Main Road, Velachery",
    department: "Roads Department",
    officer: "A. Prakash",
    stage: 4,
    reopened: 0,
    dueAt: hoursAgo(2),
    history: [
      { stage: 0, note: "Complaint received", time: hoursAgo(70) },
      { stage: 1, note: "Assigned to Roads Department", time: hoursAgo(68) },
      { stage: 2, note: "Repair work started", time: hoursAgo(40) },
      { stage: 3, note: "Marked as fixed", time: hoursAgo(12) },
      { stage: 4, note: "Citizen confirmed the fix", time: hoursAgo(6) },
    ],
  },
};