import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-8 space-y-4">
        <h2 className="text-2xl font-bold text-indigo-400">ResolveIT Dashboard</h2>
        <p className="text-slate-300">Welcome, {user?.fullName}</p>
        <p className="text-sm text-slate-400">Email: {user?.email}</p>
        <p className="text-sm text-slate-400">
          Role: <span className="text-emerald-400 font-semibold">{user?.role}</span>
        </p>
        <button
          onClick={logout}
          className="w-full bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-lg transition cursor-pointer"
        >
          Log out
        </button>
      </div>
    </div>
  );
}