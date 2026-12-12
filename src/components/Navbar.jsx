import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="bg-white shadow-sm print:hidden">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          Resolve It
        </Link>

        <div className="flex items-center gap-6 text-slate-700">
          {(!user || user.role !== "admin") && (
            <Link to="/file" className="hover:text-blue-600">File Complaint</Link>
          )}
          <Link to="/track" className="hover:text-blue-600">Track</Link>

          {user && user.role === "citizen" && (
            <Link to="/my-complaints" className="hover:text-blue-600">My Complaints</Link>
          )}

          {user && user.role !== "citizen" && (
            <>
              <Link to="/dashboard" className="hover:text-blue-600">Dashboard</Link>
              <Link to="/hotspots" className="hover:text-blue-600">Hotspots</Link>
            </>
          )}

          {user && user.role === "admin" && (
            <>
              <Link to="/escalations" className="hover:text-blue-600">Escalations</Link>
              <Link to="/analytics" className="hover:text-blue-600">Analytics</Link>
              <Link to="/qr" className="hover:text-blue-600">QR Codes</Link>
            </>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm">
                {user.name} <span className="text-slate-400">({user.role})</span>
              </span>
              <button
                onClick={handleLogout}
                className="border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}