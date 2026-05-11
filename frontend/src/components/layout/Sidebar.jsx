import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  FiFileText, FiUsers, FiBarChart2, FiLogOut,
  FiBookOpen, FiRss, FiCalendar, FiBook,
  FiStar, FiTrendingUp, FiGrid, FiAward, FiLayers,
  FiHome, FiSettings, FiPieChart, FiMenu, FiX, FiUpload, FiFile
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const role = user?.role;
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setIsMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ========== MENU ADMIN ==========
  const adminItems = [
    { to: '/admin/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/admin/users', icon: FiUsers, label: 'Gérer les comptes' },
    { to: '/admin/filieres', icon: FiLayers, label: 'Filières' },
    { to: '/admin/niveaux', icon: FiGrid, label: 'Niveaux' },
    { to: '/admin/groupes', icon: FiUsers, label: 'Groupes' },
    { to: '/admin/ues', icon: FiBook, label: 'Unités d\'enseignement' },
    { to: '/admin/inscriptions', icon: FiAward, label: 'Inscriptions' },
    { to: '/admin/certificats', icon: FiFile, label: 'Certificats' },
    { to: '/admin/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // ========== MENU SCOLARITÉ ==========
  // ========== MENU SCOLARITÉ (COMPLET) ==========
const scolariteItems = [
  { to: '/scolarite/dashboard', icon: FiBarChart2, label: ' Tableau de bord' },
  { to: '/scolarite/demandes', icon: FiFileText, label: ' Traiter les demandes' },
  { to: '/scolarite/inscriptions', icon: FiAward, label: ' Gérer inscriptions' },
  { to: '/scolarite/notes', icon: FiStar, label: ' Publier les notes' },
  { to: '/scolarite/certificats', icon: FiFile, label: ' Certificats' },
  { to: '/scolarite/actualites', icon: FiRss, label: ' Actualités' },
];

  // ========== MENU ENSEIGNANT ==========
  const enseignantItems = [
  { to: '/enseignant/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
  { to: '/enseignant/mes-modules', icon: FiBookOpen, label: 'Mes modules' },
  { to: '/enseignant/messagerie', icon: FiRss, label: 'Messagerie' },
  { to: '/enseignant/devoirs/creer', icon: FiFileText, label: 'Créer devoir' },
  { to: '/enseignant/devoirs/noter', icon: FiStar, label: 'Noter devoirs' },
  { to: '/enseignant/cours/deposer', icon: FiUpload, label: 'Déposer cours' },
  ];

  // ========== MENU ÉTUDIANT ========== (simplifié)
  const etudiantItems = [
    { to: '/etudiant/dashboard', icon: FiBarChart2, label: 'Mon tableau de bord' },
    { to: '/etudiant/cours', icon: FiBookOpen, label: 'Mes cours en ligne' },
    { to: '/etudiant/emploi-du-temps', icon: FiCalendar, label: 'Emploi du temps' },
    { to: '/etudiant/notes', icon: FiStar, label: 'Mes notes' },
    { to: '/etudiant/messagerie', icon: FiRss, label: 'Messages' },
    { to: '/etudiant/actualites', icon: FiRss, label: 'Actualités' },
    { to: '/etudiant/certificats', icon: FiFile, label: 'Mes certificats' },
    { to: '/etudiant/devoirs', icon: FiFileText, label: 'Devoirs' }
  ];

  // ========== MENU CHEF DÉPARTEMENT ==========
  const chefDepartementItems = [
    { to: '/chef/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/chef/statistiques', icon: FiTrendingUp, label: 'Statistiques' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  const getNavItems = () => {
    switch (role) {
      case 'admin': return adminItems;
      case 'scolarite': return scolariteItems;
      case 'enseignant': return enseignantItems;
      case 'etudiant': return etudiantItems;
      case 'chef_departement': return chefDepartementItems;
      default: return [];
    }
  };

  const getRoleLabel = () => {
    const labels = {
      admin: 'Administrateur',
      scolarite: 'Service Scolarité',
      enseignant: 'Enseignant',
      etudiant: 'Étudiant',
      chef_departement: 'Chef de Département',
    };
    return labels[role] || '';
  };

  const items = getNavItems();

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center justify-center md:justify-start gap-3">
          <div className="bg-white p-1.5 rounded-xl shadow-lg shrink-0">
            <img
              src="/logo.jpeg"
              alt="ISSATSO"
              className="h-8 w-auto object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden h-8 w-20 items-center justify-center text-slate-800 font-black text-xs">
              ISSATSO
            </div>
          </div>
          {!isMobile && (
            <div className="hidden md:block">
              <p className="text-white font-bold text-sm tracking-tight">ISSATSO</p>
              <p className="text-slate-400 text-[9px] font-medium uppercase tracking-wider">
                {getRoleLabel()}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Menu Principal Label */}
      <div className="px-4 pt-6 pb-3">
        <p className={`text-[10px] font-bold text-slate-500 uppercase tracking-[2px] ${isMobile && 'text-center'}`}>
          {!isMobile ? 'Menu Principal' : 'Menu'}
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => isMobile && setIsMobileOpen(false)}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              } ${isMobile && 'justify-center'}`
            }
          >
            <Icon size={isMobile ? 20 : 18} className="shrink-0" />
            {!isMobile && <span className="truncate">{label}</span>}
            {isMobile && (
              <span className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-[10px] font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                {label}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-700/50 mt-auto">
        <button
          onClick={logout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all duration-200 group ${
            isMobile && 'justify-center'
          }`}
        >
          <FiLogOut size={isMobile ? 20 : 18} className="group-hover:translate-x-1 transition-transform shrink-0" />
          {!isMobile && <span>Déconnexion</span>}
          {isMobile && (
            <span className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-[10px] font-medium rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
              Déconnexion
            </span>
          )}
        </button>
      </div>
    </>
  );

  // Mobile: affichage avec toggle
  if (isMobile) {
    return (
      <>
        {/* Mobile menu button */}
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="fixed top-4 left-4 z-50 p-2 bg-slate-900 rounded-xl shadow-lg text-white md:hidden"
        >
          {isMobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>

        {/* Mobile sidebar overlay */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        {/* Mobile sidebar */}
        <aside
          className={`fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-slate-900 to-slate-800 z-40 transform transition-transform duration-300 ease-in-out md:hidden ${
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  // Desktop: affichage normal
  return (
    <aside className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 min-h-screen flex flex-col shadow-2xl sticky top-0">
      {sidebarContent}
    </aside>
  );
};

export default Sidebar;