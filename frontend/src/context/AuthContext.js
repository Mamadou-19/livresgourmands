// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, logout as apiLogout } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Restaurer la session depuis localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('lg_user');
      if (saved) setUser(JSON.parse(saved));
    } catch {}
    setLoading(false);
  }, []);

 const login = async (credentials) => {
  const { data } = await apiLogin(credentials);
  const payload = JSON.parse(atob(data.token.split('.')[1]));

  const userProfile = {
    id:    payload.id,
    role:  payload.role,
    email: payload.email,  // selon ce que contient votre token
    nom:   payload.nom,
  };

  localStorage.setItem('lg_token', data.token);
  setUser(userProfile);
  localStorage.setItem('lg_user', JSON.stringify(userProfile));
  return { user: userProfile, token: data.token };
};
  const logout = async () => {
    try { await apiLogout(); } catch {}
    setUser(null);
    localStorage.removeItem('lg_user');
    localStorage.removeItem('lg_token');
  };

 const isAdmin = user?.role === 'administrateur';

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return ctx;
}

export default AuthContext;
