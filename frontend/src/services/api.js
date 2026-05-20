// src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// ─── Interceptor : gestion globale des erreurs ───────────────────────────────
API.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

// ─── Interceptor : attache le token ──────────────────────────────────────────  ← AJOUTEZ ICI
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('lg_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Ouvrages ─────────────────────────────────────────────────────────────────
export const getOuvrages = (params = {}) => API.get('/ouvrages', { params });
export const getOuvrage  = (id)          => API.get(`/ouvrages/${id}`);
export const createOuvrage = (data)      => API.post('/ouvrages', data);
export const updateOuvrage = (id, data)  => API.put(`/ouvrages/${id}`, data);
export const deleteOuvrage = (id)        => API.delete(`/ouvrages/${id}`);

// ─── Commandes ────────────────────────────────────────────────────────────────
export const getCommandes  = ()   => API.get('/commandes');
export const getCommande   = (id) => API.get(`/commandes/${id}`);

// ─── Utilisateurs ─────────────────────────────────────────────────────────────
export const getUtilisateurs = () => API.get('/utilisateurs');

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const login  = (credentials) => API.post('/auth/login', credentials);
export const logout = ()             => API.post('/auth/logout');
export const getMe  = ()             => API.get('/users/me');
export default API;
