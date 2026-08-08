import React, { createContext, useContext, useState } from 'react';
import { authLogin, authRegister } from '../api/client';

const AuthContext = createContext(null);

const STORAGE_KEY = 'nuur_auth';

const loadStored = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : null;
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(loadStored); // { token, user } | null
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const persist = (data) => {
    setAuth(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const login = async (identifier, password) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const data = await authLogin({ identifier, password });
      persist(data);
      return { success: true };
    } catch (err) {
      setAuthError(err.message);
      return { success: false, error: err.message };
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async ({ fullName, email, phone, password }) => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await authRegister({ fullName, email, phone, password });
      return { success: true };
    } catch (err) {
      setAuthError(err.message);
      return { success: false, error: err.message };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setAuth(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{
      user: auth?.user || null,
      token: auth?.token || null,
      isAdmin: auth?.user?.role === 'admin',
      isCustomer: auth?.user?.role === 'customer',
      authLoading,
      authError,
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
