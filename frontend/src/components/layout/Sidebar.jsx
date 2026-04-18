import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiFileText, FiUsers, FiBarChart2, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const navItems = {
  etudiant: [{ to: '/etudiant/mes-demandes', icon: FiFileText, label: 'Mes demandes' }],
  enseignant: [{ to: '/etudiant/mes-demandes', icon: FiFileText, label: 'Mes demandes' }],
  agent_scolarite: [{ to: '/agent/demandes', icon: FiFileText, label: 'Gestion des demandes' }],
  admin: [
    { to: '/admin/dashboard', icon: FiBarChart2, label: 'Tableau de bord' },
    { to: '/admin/demandes', icon: FiFileText, label: 'Toutes les demandes' },
    { to: '/admin/users', icon: FiUsers, label: 'Utilisateurs' },
  ],
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const items = navItems[user?.role] || [];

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
      <div className="px-8 pt-8 pb-4">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[2px]">
          Menu Principal
        </p>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-4 space-y-1">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all duration-200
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

      {/* Footer : Uniquement Logout */}
      <div className="p-4 border-t border-white/5">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors group"
        >
          <FiLogOut size={16} className="group-hover:translate-x-1 transition-transform" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;