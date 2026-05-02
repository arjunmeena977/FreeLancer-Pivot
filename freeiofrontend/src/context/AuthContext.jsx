import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { API } from '@/Common/ServerAPI';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [refreshToken, setRefreshToken] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const navigateByRole = useCallback((userData) => {
        const userType = userData?.user_type;
        const adminRole = userData?.admin_role;

        switch (userType) {
            case 'freelancer':
                navigate('/freelancerpages/freelancer-dashboard');
                break;
            case 'client':
                navigate('/client-dashboard');
                break;
            case 'admin':
                switch (adminRole) {
                    case 'super_admin':
                        navigate('/dashboard');
                        break;
                    case 'finance_admin':
                        navigate('/adminpages/finance-admin/dashboard');
                        break;
                    case 'support_admin':
                        navigate('/adminpages/support-admin/dashboard');
                        break;
                    case 'marketing_admin':
                        navigate('/adminpages/marketing-admin/dashboard');
                        break;
                    case 'content_admin':
                        navigate('/adminpages/content-admin/dashboard');
                        break;
                    default:
                        navigate('/');
                }
                break;
            default:
                navigate('/');
        }
    }, [navigate]);

    // Initialize auth state from storage
    useEffect(() => {
        const initAuth = () => {
            try {
                const storedUser = localStorage.getItem('user');
                const storedAccessToken = localStorage.getItem('access_token');
                const storedRefreshToken = Cookies.get('refresh_token') || localStorage.getItem('refresh_token');

                if (storedUser && storedAccessToken) {
                    setUser(JSON.parse(storedUser));
                    setAccessToken(storedAccessToken);
                    setRefreshToken(storedRefreshToken);
                    setIsAuthenticated(true);
                }
            } catch (error) {
                console.error('Failed to initialize auth:', error);
                logout();
            } finally {
                setIsLoading(false);
            }
        };

        initAuth();
    }, []);

    // Login function
    const login = useCallback((userData, tokens, rememberMe = false) => {
        try {
            // Store user and access token
            setUser(userData);
            setAccessToken(tokens.access_token);
            setRefreshToken(tokens.refresh_token);
            setIsAuthenticated(true);

            // Persist to storage
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('access_token', tokens.access_token);

            // Store refresh token in cookie if remember me, otherwise localStorage
            if (rememberMe) {
                Cookies.set('refresh_token', tokens.refresh_token, {
                    expires: 30, // 30 days
                    secure: true,
                    sameSite: 'strict'
                });
            } else {
                localStorage.setItem('refresh_token', tokens.refresh_token);
            }

            const redirectTo = localStorage.getItem('post_login_redirect');
            if (redirectTo && redirectTo.startsWith('/')) {
                localStorage.removeItem('post_login_redirect');
                navigate(redirectTo);
                return;
            }

            navigateByRole(userData);
        } catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
    }, [navigate, navigateByRole]);

    const switchAccountType = useCallback(async (targetUserType) => {
        if (!accessToken) {
            throw new Error('Not authenticated');
        }

        const currentUserType = user?.user_type;
        const allowedTypes = ['client', 'freelancer'];
        if (!allowedTypes.includes(currentUserType)) {
            throw new Error('Account switching is only available for client and freelancer accounts.');
        }

        const expectedTargetType = currentUserType === 'client' ? 'freelancer' : 'client';
        if (targetUserType !== expectedTargetType) {
            throw new Error(`Switching is allowed only from ${currentUserType} to ${expectedTargetType}.`);
        }

        const response = await fetch(`${API.BaseUrl}/auth/switch-account-type`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ user_type: targetUserType }),
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || data.message || 'Failed to switch account type');
        }

        const nextUser = data.user;
        const nextSession = data.session;

        setUser(nextUser);
        setAccessToken(nextSession.access_token);
        setRefreshToken(nextSession.refresh_token);
        setIsAuthenticated(true);

        localStorage.setItem('user', JSON.stringify(nextUser));
        localStorage.setItem('access_token', nextSession.access_token);
        localStorage.setItem('refresh_token', nextSession.refresh_token);

        if (Cookies.get('refresh_token')) {
            Cookies.set('refresh_token', nextSession.refresh_token, {
                expires: 30,
                secure: true,
                sameSite: 'strict'
            });
        }

        navigateByRole(nextUser);
        return data;
    }, [accessToken, navigateByRole, user?.user_type]);

    // Logout function
    const logout = useCallback(() => {
        // Clear state
        setUser(null);
        setAccessToken(null);
        setRefreshToken(null);
        setIsAuthenticated(false);

        // Clear storage
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        Cookies.remove('refresh_token');

        // Redirect to login
        navigate('/login');
    }, [navigate]);

    // Refresh access token
    const refreshAccessToken = useCallback(async () => {
        try {
            const currentRefreshToken = refreshToken || Cookies.get('refresh_token') || localStorage.getItem('refresh_token');

            if (!currentRefreshToken) {
                throw new Error('No refresh token available');
            }

            const response = await fetch(`${API.BaseUrl}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refresh_token: currentRefreshToken }),
            });

            if (!response.ok) {
                throw new Error('Token refresh failed');
            }

            const data = await response.json();

            // Update tokens
            setAccessToken(data.access_token);
            localStorage.setItem('access_token', data.access_token);

            return data.access_token;
        } catch (error) {
            console.error('Failed to refresh token:', error);
            logout();
            throw error;
        }
    }, [refreshToken, logout]);

    const value = {
        user,
        accessToken,
        refreshToken,
        isAuthenticated,
        isLoading,
        login,
        switchAccountType,
        logout,
        refreshAccessToken,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
