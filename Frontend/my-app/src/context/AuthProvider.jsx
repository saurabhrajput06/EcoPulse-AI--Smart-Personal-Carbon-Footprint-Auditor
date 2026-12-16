import { useState, useCallback, useMemo } from 'react';
import { AuthContext } from './authContext';
import {
  loginRequest,
  registerRequest,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY
} from '../services/api';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => readStoredUser());

  const saveSession = useCallback((authData) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await loginRequest(credentials);
      saveSession(data);
      return data;
    },
    [saveSession]
  );

  const register = useCallback(
    async (details) => {
      const data = await registerRequest(details);
      saveSession(data);
      return data;
    },
    [saveSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout
    }),
    [user, token, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
