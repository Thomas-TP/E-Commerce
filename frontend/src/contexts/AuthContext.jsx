import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';

const AuthContext = createContext({
    user: null,
    token: null,
    login: async () => { },
    register: async () => { },
    logout: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));

    const login = async ({ email, password }) => {
        // CSRF cookie for Sanctum (if using SPA auth, but we use token here for simplicity hybrid)
        // await api.get('/sanctum/csrf-cookie'); 

        const { data } = await api.post('/login', { email, password });
        setUser(data.user);
        setToken(data.access_token);
        localStorage.setItem('token', data.access_token);
    };

    const register = async ({ name, email, password, password_confirmation }) => {
        // await api.get('/sanctum/csrf-cookie');
        const { data } = await api.post('/register', { name, email, password, password_confirmation });
        setUser(data.user);
        setToken(data.access_token);
        localStorage.setItem('token', data.access_token);
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } finally {
            setUser(null);
            setToken(null);
            localStorage.removeItem('token');
        }
    };

    const [loading, setLoading] = useState(true);

    // Add token to headers if exists and fetch user
    useEffect(() => {
        const initializeAuth = async () => {
            if (token) {
                api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                try {
                    // Only fetch user if not present (could be optimized, but safer to verify token)
                    // Actually, always verifying token on mount is good practice.
                    const { data } = await api.get('/user');
                    setUser(data);
                } catch (error) {
                    console.error("Session expired or invalid:", error);
                    setUser(null);
                    setToken(null);
                    localStorage.removeItem('token');
                    delete api.defaults.headers.common['Authorization'];
                }
            } else {
                delete api.defaults.headers.common['Authorization'];
                setUser(null);
            }
            setLoading(false);
        };

        initializeAuth();
    }, [token]);

    if (loading) {
        return <div className="flex h-screen items-center justify-center bg-white dark:bg-gray-900">
            <div className="h-16 w-16 animate-spin rounded-full border-b-2 border-t-2 border-indigo-600"></div>
        </div>;
    }

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
