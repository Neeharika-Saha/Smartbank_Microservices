import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContextDef';
import { jwtDecode } from 'jwt-decode';
import { userApi } from '../api/userApi';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                return {
                    username: decoded.sub || decoded.username,
                    role: decoded.role || 'USER',
                    token
                };
            } catch (e) {
                console.error("Invalid token", e);
                localStorage.removeItem('token');
            }
        }
        return null;
    });
    const [hasProfile, setHasProfile] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkProfile = async () => {
            if (user) {
                try {
                    await userApi.getProfile(user.username);
                    setHasProfile(true);
                } catch (e) {
                    setHasProfile(false);
                }
            } else {
                setHasProfile(false);
            }
            setLoading(false);
        };
        checkProfile();
    }, [user]);

    const login = async (token) => {
        localStorage.setItem('token', token);
        const decoded = jwtDecode(token);
        const loggedUser = {
            username: decoded.sub || decoded.username,
            role: decoded.role || 'USER',
            token
        };
        setUser(loggedUser);
        
        try {
            await userApi.getProfile(loggedUser.username);
            setHasProfile(true);
        } catch (e) {
            setHasProfile(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setHasProfile(false);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, hasProfile, setHasProfile }}>
            {children}
        </AuthContext.Provider>
    );
};
