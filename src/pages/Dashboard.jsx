import { useAuth } from "../auth/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-800">
        {user.role === "admin" ? "Admin" : "Officer"} Dashboard
      </h1>
      <p className="mt-2 text-slate-600">
        Welcome, {user.name}. The complaint table and analytics will be built here next.
      </p>
    </div>
  );
}