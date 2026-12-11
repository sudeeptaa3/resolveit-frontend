import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          Resolve It
        </Link>

        <div className="flex items-center gap-6 text-slate-700">
          <Link to="/file" className="hover:text-blue-600">File Complaint</Link>
          <Link to="/track" className="hover:text-blue-600">Track</Link>
          <Link
            to="/login"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Login
          </Link>
        </div>
      </div>
    </nav>
  );
}