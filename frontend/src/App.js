import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Spinner from './components/ui/Spinner';
import LoginPage from './pages/shared/LoginPage';
import AppLayout from './components/layout/AppLayout';
import AdminDashboard from './pages/admin/DashboardPage';
import EtudiantDashboard from './pages/etudiant/EtudiantDashboard';
import GestionUEPage from './pages/admin/GestionUEPage';
import GestionECUEPage from './pages/admin/GestionECUEPage';
import GestionGroupesPage from './pages/admin/GestionGroupesPage';
import GestionInscriptionsPage from './pages/admin/GestionInscriptionsPage';
import GestionUtilisateursPage from './pages/admin/GestionUtilisateursPage';
import GestionDemandesPage from './pages/admin/GestionDemandesPage';
import GestionFilieresPage from './pages/admin/GestionFilieresPage';
import GestionNiveauxPage from './pages/admin/GestionNiveauxPage';

// Composant de protection des routes
const RequireAuth = ({ children, roles }) => {
  const { user, loading, estConnecte } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner /></div>;
  if (!estConnecte) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

// Redirection selon le rôle
const RedirectByRole = () => {
  const { user, loading, estConnecte } = useAuth();
  if (loading) return <Spinner />;
  if (!estConnecte) return <Navigate to="/login" replace />;
  
  const routes = {
    admin: '/admin/dashboard',
    scolarite: '/scolarite/dashboard',
    enseignant: '/enseignant/mes-enseignements',
    etudiant: '/etudiant/mes-demandes',
    chef_departement: '/chef/dashboard',
  };
  return <Navigate to={routes[user?.role] || '/login'} replace />;
};

const AppRoutes = () => (
  <Routes>
    {/* Routes publiques */}
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<RedirectByRole />} />

    {/* Routes protégées avec Layout */}
    <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
      
      {/* Admin */}
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/ues" element={<GestionUEPage />} />
<Route path="/admin/ecues" element={<GestionECUEPage />} />
<Route path="/admin/groupes" element={<GestionGroupesPage />} />
<Route path="/admin/inscriptions" element={<GestionInscriptionsPage />} />
<Route path="/admin/demandes" element={<GestionDemandesPage />} />
<Route path="/admin/niveaux" element={<GestionNiveauxPage />} />

<Route path="/admin/users" element={<GestionUtilisateursPage />} />
<Route path="/admin/filieres" element={<GestionFilieresPage />} />

      {/* Scolarité */}
      <Route path="/scolarite/dashboard" element={<div className="p-8">Dashboard Scolarité (à venir)</div>} />
      
      {/* Enseignant */}
      <Route path="/enseignant/mes-enseignements" element={<div className="p-8">Mes enseignements (à venir)</div>} />
      
      {/* Étudiant */}
      <Route path="/etudiant/dashboard" element={<EtudiantDashboard />} />

      <Route path="/etudiant/mes-demandes" element={<div className="p-8">Mes demandes (à venir)</div>} />
      <Route path="/etudiant/mes-resultats" element={<div className="p-8">Mes résultats (à venir)</div>} />
      
      {/* Pages partagées */}
      <Route path="/actualites" element={<div className="p-8">Actualités (à venir)</div>} />
      <Route path="/cours" element={<div className="p-8">Cours (à venir)</div>} />
    </Route>

    {/* 404 */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppRoutes />
      <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        hideProgressBar={false}
        newestOnTop 
        closeOnClick 
        pauseOnHover 
        theme="light" 
      />
    </AuthProvider>
  </BrowserRouter>
);

export default App;