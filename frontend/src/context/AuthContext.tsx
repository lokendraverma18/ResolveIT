import{
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import api from '../api/axios';
import type { LoginResponse, User } from '../types/auth';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType |undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode}) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    // Runs once when the app starts (retores login state after page refresh)
    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token){
            setLoading(false);
            return;
        }

        api
        .get<User>('/users/me')
        .then((res) => setUser(res.data))
        .catch(() => {
            localStorage.removeItem('token');
            setUser(null);
        })
        .finally(() => setLoading(false));
    }, []);

    const login = async (email: string, password: string) => {
        const loginRes = await api.post<LoginResponse>('/auth/login',{
            email,
            password,
        });
        localStorage.setItem('token', loginRes.data.accessToken);

        const meRes = await api.get<User>('/users/me');
        setUser(meRes.data);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value ={{user, loading, login, logout}}>
            {children}
        </AuthContext.Provider>
    );
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside an AuthProvider');
    }
    return context;
}