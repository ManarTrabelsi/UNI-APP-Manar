// frontend/src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth.service';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const login = useCallback(async (email, motDePasse) => {
    const { data } = await authService.connexion({ email, motDePasse });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const verifierToken = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await authService.moi();
        setUser(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    };
    verifierToken();
  }, [token, logout]);

  const isAdmin = user?.role === 'admin';
  const isScolarite = user?.role === 'scolarite';
  const isEnseignant = user?.role === 'enseignant';
  const isEtudiant = user?.role === 'etudiant';
  const isChefDepartement = user?.role === 'chef_departement';
  const estConnecte = !!token;

  return (
    <AuthContext.Provider value={{
      user, token, loading, estConnecte,
      isAdmin, isScolarite, isEnseignant, isEtudiant, isChefDepartement,
      login, logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};