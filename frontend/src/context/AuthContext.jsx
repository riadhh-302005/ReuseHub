/**
 * frontend/src/context/AuthContext.jsx
 * Purpose: Manages global authentication state backed by Django session cookies.
 * Provides user info, login, register, logout, and profile refresh helpers.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axiosClient, { ensureCsrfCookie } from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      await ensureCsrfCookie();
      const response = await axiosClient.get('/api/auth/me/');
      if (response.data.authenticated) {
        setUser(response.data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const response = await axiosClient.post('/api/auth/login/', credentials);
    setUser(response.data.user);
    return response.data;
  };

  const register = async (formData) => {
    const response = await axiosClient.post('/api/auth/register/', formData);
    setUser(response.data.user);
    return response.data;
  };

  const logout = async () => {
    await axiosClient.post('/api/auth/logout/');
    setUser(null);
  };

  const updateProfile = async (profileData) => {
    const response = await axiosClient.post('/api/auth/profile/', profileData);
    setUser(response.data.user);
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading,
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
