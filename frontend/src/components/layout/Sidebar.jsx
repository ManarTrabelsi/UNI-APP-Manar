import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiFileText, FiUsers, FiBarChart2, FiLogOut,
  FiBookOpen, FiRss, FiCalendar, FiBook,
  FiStar, FiTrendingUp, FiGrid, FiAward, FiLayers,
  FiHome, FiSettings, FiPieChart
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const role = user?.role;

  // ========== MENU ADMIN ==========
  const adminItems = [
    { to: '/admin/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/admin/users', icon: FiUsers, label: 'Gérer les comptes' },
    { to: '/admin/filieres', icon: FiLayers, label: 'Filières' },
    { to: '/admin/niveaux', icon: FiGrid, label: 'Niveaux' },
    { to: '/admin/groupes', icon: FiUsers, label: 'Groupes' },
    { to: '/admin/ues', icon: FiBook, label: 'Unités d\'enseignement' },
    { to: '/admin/ecues', icon: FiBookOpen, label: 'Modules (ECUE)' },
    { to: '/admin/inscriptions', icon: FiAward, label: 'Inscriptions' },
    { to: '/admin/demandes', icon: FiFileText, label: 'Traiter les demandes' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // ========== MENU SCOLARITÉ ==========
  const scolariteItems = [
    { to: '/scolarite/demandes', icon: FiFileText, label: 'Traiter les demandes' },
    { to: '/scolarite/notes', icon: FiBook, label: 'Publier les notes' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // ========== MENU ENSEIGNANT ==========
  const enseignantItems = [
    { to: '/enseignant/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/enseignant/mes-modules', icon: FiBookOpen, label: 'Mes modules' },
    { to: '/enseignant/saisie-notes', icon: FiStar, label: 'Saisir les notes' },
    { to: '/enseignant/mes-cours', icon: FiBook, label: 'Mes cours' },
    { to: '/enseignant/etudiants', icon: FiUsers, label: 'Liste des étudiants' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // ========== MENU ÉTUDIANT ========== (complet)
  const etudiantItems = [
    { to: '/etudiant/dashboard', icon: FiBarChart2, label: 'Mon tableau de bord' },
    { to: '/etudiant/cours', icon: FiBookOpen, label: 'Mes cours en ligne' },
    { to: '/etudiant/emploi-du-temps', icon: FiCalendar, label: 'Emploi du temps' },
    { to: '/etudiant/actualites', icon: FiRss, label: 'Actualités' },
    { to: '/etudiant/mes-demandes', icon: FiFileText, label: 'Mes demandes' },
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

  return (
    <aside className="w-64 bg-[#1B2D42] min-h-screen flex flex-col border-r border-white/5 font-sans">
      {/* Logo */}
      <div className="p-8 border-b border-white/5">
        <div className="bg-white p-1.5 rounded inline-block">
          <img
            src="/logo.jpeg"
            alt="ISSATSO"
            className="h-10 w-auto object-contain"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <div className="hidden h-10 w-24 items-center justify-center text-[#1B2D42] font-black text-sm">
            ISSATSO
          </div>
        </div>
      </div>

      {/* Info utilisateur */}
      <div className="px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.prenom?.[0]}{user?.nom?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
              {getRoleLabel()}
            </p>
          </div>
        </div>
      </div>

      {/* Label */}
      <div className="px-6 pt-6 pb-3">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[2px]">
          Menu Principal
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`
            }
          >
            <Icon size={18} />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10 mt-auto">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors group"
        >
          <FiLogOut size={18} className="group-hover:translate-x-1 transition-transform" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;