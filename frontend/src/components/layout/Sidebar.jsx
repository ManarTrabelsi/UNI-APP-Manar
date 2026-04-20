import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiFileText, FiUsers, FiBarChart2, FiLogOut, 
  FiBookOpen, FiGrid, FiUserCheck, FiAward, 
  FiDownload, FiRss, FiHome, FiCalendar, FiSettings,
  FiBook, FiStar, FiTrendingUp, FiBell, FiDatabase
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const role = user?.role;

  // ========== MENU ADMIN ==========
  const adminItems = [
    { to: '/admin/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/admin/filieres', icon: FiGrid, label: 'Filières' },
    { to: '/admin/niveaux', icon: FiBookOpen, label: 'Niveaux' },
    { to: '/admin/ues', icon: FiDatabase, label: 'Unités d\'Enseignement (UE)' },
    { to: '/admin/ecues', icon: FiBook, label: 'Éléments Constitutifs (ECUE)' },
    { to: '/admin/groupes', icon: FiUsers, label: 'Groupes' },
    { to: '/admin/inscriptions', icon: FiUserCheck, label: 'Inscriptions' },
    { to: '/admin/users', icon: FiUsers, label: 'Utilisateurs' },
    { to: '/admin/demandes', icon: FiFileText, label: 'Demandes' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // ========== MENU SCOLARITÉ ==========
  const scolariteItems = [
    { to: '/scolarite/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/scolarite/inscriptions', icon: FiUserCheck, label: 'Inscriptions' },
    { to: '/scolarite/ues', icon: FiDatabase, label: 'UE / ECUE' },
    { to: '/scolarite/notes', icon: FiBook, label: 'Publication notes' },
    { to: '/scolarite/demandes', icon: FiFileText, label: 'Demandes' },
    { to: '/scolarite/releves', icon: FiDownload, label: 'Relevés PDF' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // ========== MENU ENSEIGNANT ==========
  const enseignantItems = [
    { to: '/enseignant/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/enseignant/mes-ecue', icon: FiBookOpen, label: 'Mes ECUE' },
    { to: '/enseignant/saisie-notes', icon: FiStar, label: 'Saisie des notes' },
    { to: '/enseignant/mes-cours', icon: FiBook, label: 'Mes cours' },
    { to: '/enseignant/classement', icon: FiTrendingUp, label: 'Classement' },
    { to: '/cours', icon: FiFileText, label: 'Bibliothèque' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // ========== MENU ÉTUDIANT ==========
  const etudiantItems = [
    { to: '/etudiant/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/etudiant/mes-notes', icon: FiBook, label: 'Mes notes' },
    { to: '/etudiant/mes-resultats', icon: FiAward, label: 'Mes résultats' },
    { to: '/etudiant/mon-releve', icon: FiDownload, label: 'Mon relevé' },
    { to: '/etudiant/mes-demandes', icon: FiFileText, label: 'Mes demandes' },
    { to: '/cours', icon: FiBookOpen, label: 'Cours en ligne' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
    { to: '/etudiant/emploi-temps', icon: FiCalendar, label: 'Emploi du temps' },
  ];

  // ========== MENU CHEF DÉPARTEMENT ==========
  const chefDepartementItems = [
    { to: '/chef/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/chef/filieres', icon: FiGrid, label: 'Ma filière' },
    { to: '/chef/enseignants', icon: FiUsers, label: 'Enseignants' },
    { to: '/chef/etudiants', icon: FiUserCheck, label: 'Étudiants' },
    { to: '/chef/classement', icon: FiTrendingUp, label: 'Classement' },
    { to: '/chef/statistiques', icon: FiBarChart2, label: 'Statistiques' },
    { to: '/actualites', icon: FiRss, label: 'Actualités' },
  ];

  // Sélection du menu selon le rôle
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return adminItems;
      case 'scolarite':
        return scolariteItems;
      case 'enseignant':
        return enseignantItems;
      case 'etudiant':
        return etudiantItems;
      case 'chef_departement':
        return chefDepartementItems;
      default:
        return [];
    }
  };

  const items = getNavItems();

  return (
    <aside className="w-64 bg-[#1B2D42] min-h-screen flex flex-col border-r border-white/5 font-sans">
      {/* Header : Logo ISSATSO */}
      <div className="p-8 border-b border-white/5">
        <div className="bg-white p-1.5 rounded inline-block">
          <img
            src="/logo.jpeg"
            alt="ISSATSO"
            className="h-10 w-auto object-contain"
          />
        </div>
      </div>

      

      {/* Navigation Label */}
      <div className="px-6 pt-6 pb-3">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[2px]">
          Menu Principal
        </p>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-1">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
              ${isActive 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}
            `}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer : Logout */}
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