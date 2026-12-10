import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem('samy_user');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    const [token, setToken] = useState(() => localStorage.getItem('samy_token') || '');
    const [loading, setLoading] = useState(Boolean(localStorage.getItem('samy_token')));
    const [authModalOpen, setAuthModalOpen] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);

    const persistSession = (newToken, newUser) => {
        if (newToken) {
            localStorage.setItem('samy_token', newToken);
            setToken(newToken);
        }
        if (newUser) {
            localStorage.setItem('samy_user', JSON.stringify(newUser));
            setUser(newUser);
        }
    };

    const logout = useCallback(() => {
        localStorage.removeItem('samy_token');
        localStorage.removeItem('samy_user');
        setToken('');
        setUser(null);
    }, []);

    const refreshUser = useCallback(async () => {
        const activeToken = localStorage.getItem('samy_token');
        if (!activeToken) {
            setLoading(false);
            return null;
        }
        try {
            const res = await axiosClient.get('/auth/me');
            const profile = res.data?.user || res.data;
            persistSession(activeToken, profile);
            return profile;
        } catch {
            logout();
            return null;
        } finally {
            setLoading(false);
        }
    }, [logout]);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    const handleAuthSuccess = (resData) => {
        const newToken = resData.token;
        const newUser = resData.user;
        persistSession(newToken, newUser);
        setAuthModalOpen(false);
        if (typeof pendingAction === 'function') {
            const cb = pendingAction;
            setPendingAction(null);
            cb(newUser);
        }
        return newUser;
    };

    const login = async (email, password) => {
        const res = await axiosClient.post('/auth/login', { email, password });
        return handleAuthSuccess(res.data);
    };

    const register = async ({ name, email, password, phone }) => {
        const res = await axiosClient.post('/auth/register', { name, email, password, phone });
        return handleAuthSuccess(res.data);
    };

    const googleLogin = async (credential) => {
        const res = await axiosClient.post('/auth/google', {
            credential,
            idToken: credential,
        });
        return handleAuthSuccess(res.data);
    };

    const sendMobileOtp = async (phone) => {
        const res = await axiosClient.post('/auth/send-mobile-otp', { phone });
        return res.data;
    };

    const verifyMobileOtp = async (phone, otp) => {
        const res = await axiosClient.post('/auth/verify-mobile-otp', { phone, otp });
        const updatedUser = res.data?.user || { ...user, phone, mobile_verified: true };
        persistSession(token, updatedUser);
        return res.data;
    };

    const openAuthModal = (onSuccessCallback = null) => {
        if (onSuccessCallback) {
            setPendingAction(() => onSuccessCallback);
        } else {
            setPendingAction(null);
        }
        setAuthModalOpen(true);
    };

    const closeAuthModal = () => {
        setAuthModalOpen(false);
        setPendingAction(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                isAuthenticated: Boolean(user && token),
                login,
                register,
                googleLogin,
                logout,
                refreshUser,
                sendMobileOtp,
                verifyMobileOtp,
                authModalOpen,
                openAuthModal,
                closeAuthModal,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);