import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./routes/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FileComplaint from "./pages/Filecomplaint";
import TrackComplaint from "./pages/Trackcomplaint";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import MyComplaints from "./pages/MyComplaints";
import Hotspots from "./pages/Hotspots";
import Escalations from "./pages/Escalations";
import QrGenerator from "./pages/QrGenerator";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/file"
            element={
              <ProtectedRoute roles={["citizen", "officer"]}>
                <FileComplaint />
              </ProtectedRoute>
            }
          />
          <Route path="/track" element={<TrackComplaint />} />
          <Route
            path="/my-complaints"
            element={
              <ProtectedRoute roles={["citizen"]}>
                <MyComplaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={["officer", "admin"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hotspots"
            element={
              <ProtectedRoute roles={["officer", "admin"]}>
                <Hotspots />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute roles={["admin"]}>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/escalations"
            element={
              <ProtectedRoute roles={["admin"]}>
                <Escalations />
              </ProtectedRoute>
            }
          />
          <Route
            path="/qr"
            element={
              <ProtectedRoute roles={["admin"]}>
                <QrGenerator />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <div className="kasavu print:hidden" />
    </div>
  );
}