import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Spinner from './components/ui/Spinner';
import LoginPage from './pages/shared/LoginPage';

// Composant de protection (temporaire, redirige vers login)
const RequireAuth = ({ children }) => {
  const { loading, estConnecte } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (!estConnecte) return <Navigate to="/login" replace />;
  return children;
};

// Dashboard temporaire après connexion
const DashboardTemp = () => {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">✅</span>
        </div>
        <h1 className="text-2xl font-bold text-[#1B2D42] mb-2">
          Bienvenue {user?.prenom} {user?.nom}
        </h1>
        <p className="text-slate-500 mb-4">Rôle : <span className="font-semibold">{user?.role}</span></p>
        <div className="p-3 bg-slate-50 rounded-lg mb-6">
          <p className="text-xs text-slate-400">Email: {user?.email}</p>
        </div>
        <p className="text-sm text-amber-600 mb-6">⚠️ Dashboard en cours de construction...</p>
        <button 
          onClick={logout}
          className="px-6 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
        >
          Se déconnecter
        </button>
      </div>
    </div>
  );
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={
      <RequireAuth>
        <DashboardTemp />
      </RequireAuth>
    } />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppRoutes />
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false}
        newestOnTop closeOnClick pauseOnHover theme="light" />
    </AuthProvider>
  </BrowserRouter>
);

export default App;