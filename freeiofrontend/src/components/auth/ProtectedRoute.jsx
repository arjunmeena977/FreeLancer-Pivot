import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
    const { user, isAuthenticated, isLoading } = useAuth();

    // Show nothing while checking auth status
    if (isLoading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    // Check if user has required role
    if (allowedRoles.length > 0) {
        const userRole = user.user_type;
        const adminRole = user.admin_role;

        // Check if user's role is in allowed roles
        const hasAccess = allowedRoles.some(role => {
            // For admin roles, check both user_type and admin_role
            if (role.includes('_admin')) {
                return userRole === 'admin' && adminRole === role;
            }
            // For client/freelancer, just check user_type
            return userRole === role;
        });

        if (!hasAccess) {
            // Redirect unauthorized users to their correct dashboard instead of login
            if (userRole === 'client') {
                return <Navigate to="/clientpages/clientdashboard" replace />;
            } else if (userRole === 'freelancer') {
                return <Navigate to="/freelancerpages/freelancer-dashboard" replace />;
            } else if (userRole === 'admin') {
                return <Navigate to="/dashboard" replace />;
            }
            return <Navigate to="/login" replace />;
        }
    }

    // User is authenticated and authorized
    return children;
}
