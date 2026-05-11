import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Spinner from './components/ui/Spinner';
import DeposerCours from './pages/enseignant/DeposerCours';
import ScolariteDashboard from './pages/scolarite/ScolariteDashboard';
import PublierNotes from './pages/scolarite/PublierNotes';
import MesNotes from './pages/etudiant/MesNotes';
import MesCertificats from './pages/MesCertificats';
import GestionCertificats from './pages/GestionCertificats';

// Layout
import AppLayout from './components/layout/AppLayout';
import MesModules from './pages/enseignant/MesModules';
import GererActualites from './pages/admin/GererActualites';

// Pages Auth & Public
import HomePage from './pages/HomePage';
import LoginPage from './pages/shared/LoginPage';
import NoterDevoirs from './pages/enseignant/NoterDevoirs';

// Pages Admin
import AdminDashboard from './pages/admin/DashboardPage';
import GestionUEPage from './pages/admin/GestionUEPage';
import GestionECUEPage from './pages/admin/GestionECUEPage';
import GestionGroupesPage from './pages/admin/GestionGroupesPage';
import GestionInscriptionsPage from './pages/admin/GestionInscriptionsPage';
import GestionUtilisateursPage from './pages/admin/GestionUtilisateursPage';
import GestionDemandesPage from './pages/admin/GestionDemandesPage';
import GestionFilieresPage from './pages/admin/GestionFilieresPage';
import GestionNiveauxPage from './pages/admin/GestionNiveauxPage';

// Pages Étudiant
import EtudiantDashboard from './pages/etudiant/EtudiantDashboard';
import CoursEtudiantPage from './pages/etudiant/CoursEtudiantPage';
import ActualitesPage from './pages/etudiant/ActualitesPage';
import EmploiDuTempsPage from './pages/etudiant/EmploiDuTempsPage';
import AssignmentsPage from './pages/etudiant/AssignmentsPage';
import EnseignantDashboard from './pages/enseignant/EnseignantDashboard';
import MessagerieEnseignant from './pages/enseignant/MessagerieEnseignant';
import MessagerieEtudiant from './pages/etudiant/MessagerieEtudiant';
import DebugAPIPage from './pages/DebugAPIPage';

import CreerDevoir from './pages/enseignant/CreerDevoir';

/* ── Garde d'authentification ── */
const RequireAuth = ({ children, roles }) => {
  const { user, loading, estConnecte } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (!estConnecte) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

/* ── Redirection par rôle ── */
const RedirectByRole = () => {
  const { user, loading, estConnecte } = useAuth();
  if (loading) return <Spinner />;
  if (!estConnecte) return <Navigate to="/home" replace />;

  const routes = {
    admin: '/admin/dashboard',
    scolarite: '/scolarite/dashboard',
    enseignant: '/enseignant/mes-enseignements',
    etudiant: '/etudiant/dashboard',
    chef_departement: '/chef/dashboard',
  };
  return <Navigate to={routes[user?.role] || '/home'} replace />;
};

/* ── Routes ── */
const AppRoutes = () => (
  <Routes>
    {/* Publiques */}
    <Route path="/home" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/debug-api" element={<DebugAPIPage />} />
    <Route path="/" element={<RedirectByRole />} />

    {/* Protégées avec Layout */}
    <Route element={<RequireAuth><AppLayout /></RequireAuth>}>

      {/* ── Admin ── */}
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/ues" element={<GestionUEPage />} />
      <Route path="/admin/ecues" element={<GestionECUEPage />} />
      <Route path="/admin/groupes" element={<GestionGroupesPage />} />
      <Route path="/admin/inscriptions" element={<GestionInscriptionsPage />} />
      <Route path="/admin/demandes" element={<GestionDemandesPage />} />
      <Route path="/admin/niveaux" element={<GestionNiveauxPage />} />
      <Route path="/admin/users" element={<GestionUtilisateursPage />} />
      <Route path="/admin/filieres" element={<GestionFilieresPage />} />
      <Route path="/admin/actualites" element={<GererActualites />} />
      <Route path="/admin/certificats" element={<GestionCertificats />} />

      {/* ── Scolarité ── */}
     
      <Route
        path="/scolarite/demandes"
        element={<GestionDemandesPage />}
      />
<Route path="/scolarite/actualites" element={<GererActualites />} />
      <Route path="/scolarite/inscriptions" element={<GestionInscriptionsPage />} />
<Route path="/scolarite/dashboard" element={<ScolariteDashboard />} />
<Route path="/scolarite/notes" element={<PublierNotes />} />
<Route path="/scolarite/certificats" element={<GestionCertificats />} />

      {/* ── Enseignant ── */}
      <Route
        path="/enseignant/mes-enseignements"
        element={<div className="p-8">Mes enseignements (à venir)</div>}
      />
      <Route path="/enseignant/devoirs/creer" element={<CreerDevoir />} />
<Route path="/enseignant/devoirs/noter" element={<NoterDevoirs />} />
<Route path="/enseignant/cours/deposer" element={<DeposerCours />} />

<Route path="/enseignant/mes-modules" element={<MesModules />} />
<Route path="/enseignant/dashboard" element={<EnseignantDashboard />} />
<Route path="/enseignant/messagerie" element={<MessagerieEnseignant />} />

      {/* ── Étudiant ── (MODULE SIMPLIFIÉ) */}
      <Route path="/etudiant/dashboard" element={<EtudiantDashboard />} />
      <Route path="/etudiant/cours" element={<CoursEtudiantPage />} />
      <Route path="/etudiant/emploi-du-temps" element={<EmploiDuTempsPage />} />
      <Route path="/etudiant/actualites" element={<ActualitesPage />} />
<Route path="/etudiant/devoirs" element={<AssignmentsPage />} />
<Route path="/etudiant/messagerie" element={<MessagerieEtudiant />} />
<Route path="/etudiant/notes" element={<MesNotes />} />
<Route path="/etudiant/certificats" element={<MesCertificats />} />

      {/* Pages partagées (accessible à tous les rôles) */}
      <Route path="/actualites" element={<ActualitesPage />} />

      {/* ── Chef de département ── */}
      <Route
        path="/chef/dashboard"
        element={<div className="p-8">Dashboard Chef de Département (à venir)</div>}
      />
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