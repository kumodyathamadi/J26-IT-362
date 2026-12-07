import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AUTH_TOKEN_STORAGE_KEY,
  AUTH_USER_STORAGE_KEY,
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/api';

const AuthContext = createContext(null);

function readStoredToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(readStoredUser);
  const [authLoading, setAuthLoading] = useState(() => Boolean(readStoredToken()));

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      if (nextToken && nextUser) {
        localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, nextToken);
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token) {
        setAuthLoading(false);
        return;
      }
      try {
        const freshUser = await fetchCurrentUser();
        if (active && freshUser) {
          persistSession(token, freshUser);
        }
      } catch (err) {
        if (active && err?.response?.status === 401) {
          persistSession(null, null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token, persistSession]);

  const login = useCallback(async ({ email, password }) => {
    const data = await loginUser({ email, password });
    persistSession(data.access_token, data.user);
    return data.user;
  }, [persistSession]);

  const register = useCallback(async ({ full_name, email, password }) => {
    const data = await registerUser({ full_name, email, password });
    persistSession(data.access_token, data.user);
    return data.user;
  }, [persistSession]);

  const value = {
    user,
    token,
    authLoading,
    isAuthenticated: Boolean(token && user),
    isAdmin: Boolean(token && user && user.role === 'admin'),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
