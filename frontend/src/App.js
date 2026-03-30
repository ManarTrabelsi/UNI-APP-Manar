import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/index.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import Spinner from './components/ui/Spinner';

import LoginPage          from './pages/shared/LoginPage';
import NotFoundPage       from './pages/shared/NotFoundPage';
import MesDemandesPage    from './pages/etudiant/MesDemandesPage';
import DemandesAgentPage  from './pages/agent/DemandesAgentPage';
import DashboardPage      from './pages/admin/DashboardPage';
import UsersPage          from './pages/admin/UsersPage';
import DemandesAdminPage  from './pages/admin/DemandesAdminPage';

// ─── Guard routes ─────────────────────────────────────────────────────────────
const RequireAuth = ({ children, roles }) => {
  const { user, loading, estConnecte } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (!estConnecte) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/login" replace />;
  return children;
};

const RedirectByRole = () => {
  const { user, estConnecte, loading } = useAuth();
  if (loading)     return <Spinner />;
  if (!estConnecte) return <Navigate to="/login" replace />;
  const map = { etudiant: '/etudiant/mes-demandes', enseignant: '/etudiant/mes-demandes', agent_scolarite: '/agent/demandes', admin: '/admin/dashboard' };
  return <Navigate to={map[user?.role] || '/login'} replace />;
};

// ─── App ──────────────────────────────────────────────────────────────────────
const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/"      element={<RedirectByRole />} />

    {/* Etudiant */}
    <Route element={<RequireAuth roles={['etudiant','enseignant']}><AppLayout /></RequireAuth>}>
      <Route path="/etudiant/mes-demandes" element={<MesDemandesPage />} />
    </Route>

    {/* Agent scolarité */}
    <Route element={<RequireAuth roles={['agent_scolarite']}><AppLayout /></RequireAuth>}>
      <Route path="/agent/demandes" element={<DemandesAgentPage />} />
    </Route>

    {/* Admin */}
    <Route element={<RequireAuth roles={['admin']}><AppLayout /></RequireAuth>}>
      <Route path="/admin/dashboard" element={<DashboardPage />} />
      <Route path="/admin/demandes"  element={<DemandesAdminPage />} />
      <Route path="/admin/users"     element={<UsersPage />} />
    </Route>

    <Route path="*" element={<NotFoundPage />} />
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