import React, { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { api, setAuthToken } from './api.jsx';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function RoleRoute({ children, allow = ['agent','admin'] }) {
    const { user, ready } = useAuth();
    const location = useLocation();
    if (!ready) return <div style={{padding:16}}>Загрузка…</div>;
    if (!user || !allow.includes(user.role)) return <Navigate to="/" replace state={{ from: location }} />;
    return children;
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const t = localStorage.getItem('token');
        if (t) {
            setAuthToken(t);
            api.get('/auth/me')
                .then(r => setUser(r.data))
                .catch(() => setAuthToken(null))
                .finally(() => setReady(true));
        } else {
            setReady(true);
        }
    }, []);

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
    };

    const register = async (name, email, password) => {
        const { data } = await api.post('/auth/register', { name, email, password });
        setAuthToken(data.token);
        setUser(data.user);
        return data.user;
    };

    const logout = () => {
        setAuthToken(null);
        setUser(null);
    };

    return (
        <AuthCtx.Provider value={{ user, ready, login, register, logout }}>
            {children}
        </AuthCtx.Provider>
    );
}

export function PrivateRoute({ children }) {
    const { user, ready } = useAuth();
    const location = useLocation();
    if (!ready) return <div style={{padding:16}}>Загрузка…</div>;
    if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
    return children;
}
