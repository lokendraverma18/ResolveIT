import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    LogOut,
    Menu,
    ShieldCheck,
    Ticket,
    X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/auth';

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
    ADMIN: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    SUPPORT_AGENT: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    EMPLOYEE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

const NAV_ITEMS = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tickets', label: 'Tickets', icon: Ticket },
];

export default function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white flex">
            {/* Mobile dark overlay when sidebar is open */}
            {sidebarOpen && (
                <div
                className="fixed inster-0 bg-black/60 z-20 md:hidden"
                onClick={ () => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
            className={`fixed md:static insert-y-0 left-0 z-30 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transformtrnsition-transform duration-200 ${
                sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
            }`}
            >
                <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
                    <div className="felx items-center gap-2 text-indigo-400 font bold text-xl">
                        <ShieldCheck className="w-6 h-6" />
                        <span>ResolveIT</span>
                    </div>
                    <button
                    className="md:hidden text-slate-400 hover:text-white cursor-pointer"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close menu"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 p-4 space-y-1">
                    {NAV_ITEMS.map(({ to, label, icon: Icon}) => (
                        <NavLink
                        key={to}
                        to={to}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) => 
                        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                            isActive
                            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent'
                        }`
                    }
                    >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                    </NavLink>
                    ))}
                </nav>

                {/* Logged-in User Footer */}
                <div className="p-4 border-t border-slate-800 space-y-3">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-hite truncate">
                            {user?.fullName}
                        </p>
                        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                        {user && (
                            <span
                            className={`inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                                ROLE_BADGE_STYLES[user.role]
                            }`}
                            >
                                {user.role.replace('_', ' ')}
                            </span>
                        )}
                    </div>

                    <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm py-2 rounded-lg transition cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Log out</span>
                    </button>
                </div>
            </aside>

            { /* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 px-6 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between">
                <button
                  className="md:hidden text-slate-300 hover:text-white cursor-pointer"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open menu"
                >
                    <Menu className="w-6 h-6" />
                </button>
                <p className="text-sm text-slate-400 ml-auto">
                    Signed in as <span className="text-white font-medium">{user?.fullName}</span>
                </p>
            </header>

            {/* Child route (DashboardPage / TicketsPage) renders here */}
            <main className="flex-1 p-6 overflow-auto">
                <Outlet />
            </main>
            </div>
        </div>
    );
}