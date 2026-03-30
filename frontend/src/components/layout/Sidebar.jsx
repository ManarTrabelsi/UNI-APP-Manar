import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiFileText, FiUsers, FiBarChart2, FiBook, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitiales } from '../../utils/helpers';

const navItems = {
  etudiant:       [{ to: '/etudiant/mes-demandes', icon: FiFileText, label: 'Mes demandes' }],
  agent_scolarite:[{ to: '/agent/demandes',        icon: FiFileText, label: 'Demandes' }],
  admin:          [
    { to: '/admin/dashboard',  icon: FiBarChart2, label: 'Dashboard' },
    { to: '/admin/demandes',   icon: FiFileText,  label: 'Demandes' },
    { to: '/admin/users',      icon: FiUsers,     label: 'Utilisateurs' },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const items = navItems[user?.role] || [];

  return (
    <aside className="w-64 min-h-screen bg-secondary-900 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-secondary-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <FiBook className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">ISSATSO</p>
            <p className="text-secondary-400 text-xs">Gestion universitaire</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-secondary-300 hover:bg-secondary-800 hover:text-white'
              }`
            }>
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="px-3 py-4 border-t border-secondary-700">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
            {getInitiales(user?.nom, user?.prenom)}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.prenom} {user?.nom}</p>
            <p className="text-secondary-400 text-xs truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-secondary-300 hover:bg-secondary-800 hover:text-white transition-colors">
          <FiLogOut className="w-4 h-4" />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;