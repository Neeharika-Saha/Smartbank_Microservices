import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContextDef';

const ProtectedRoute = ({ adminOnly = false }) => {
    const { user, loading, hasProfile } = useContext(AuthContext);
    const location = useLocation();

    if (loading) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading session...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Force redirection to profile page if user has not completed their profile
    if (!hasProfile && location.pathname !== '/profile') {
        return <Navigate to="/profile" replace />;
    }

    if (adminOnly && user.role !== 'ADMIN') {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
