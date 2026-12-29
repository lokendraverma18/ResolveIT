import { type ReactNode} from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/auth';

interface ProtectedRouteProps{
    children: ReactNode;
    allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
    children,
    allowedRoles,
}: ProtectedRouteProps) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center">
                Checking session...
            </div>
        );
    }

    // Not logged in -> sent to /login
    if (!user){
        return <Navigate to="/login" replace />;
    }

    // Logged in, but missing required role -> send to /dashboard
    if (allowedRoles && !allowedRoles.includes(user.role)){
        return <Navigate to="dashboard" replace />;
    }
    return <>{children}</>;
}