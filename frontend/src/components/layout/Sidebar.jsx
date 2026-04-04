import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiFileText, FiUsers, FiBarChart2, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitiales } from '../../utils/helpers';

const navItems = {
  etudiant:        [{ to: '/etudiant/mes-demandes', icon: FiFileText,  label: 'Mes demandes' }],
  enseignant:      [{ to: '/etudiant/mes-demandes', icon: FiFileText,  label: 'Mes demandes' }],
  agent_scolarite: [{ to: '/agent/demandes',        icon: FiFileText,  label: 'Demandes' }],
  admin: [
    { to: '/admin/dashboard', icon: FiBarChart2, label: 'Dashboard' },
    { to: '/admin/demandes',  icon: FiFileText,  label: 'Demandes' },
    { to: '/admin/users',     icon: FiUsers,     label: 'Utilisateurs' },
  ],
};

/* Pixel mark — ISSATSO brand atom */
const PixelMark = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 7px)', gap: '2.5px', flexShrink: 0 }}>
    {[1,0,1, 1,1,1, 0,1,1].map((on, i) => (
      <div key={i} style={{
        width: 7, height: 7, borderRadius: 1.5,
        background: on ? '#5B8DB8' : '#253D57',
      }} />
    ))}
  </div>
);

const Sidebar = () => {
  const { user, logout } = useAuth();
  const items = navItems[user?.role] || [];

  return (
    <aside
      className="w-[220px] min-h-screen flex flex-col"
      style={{ background: '#1B2D42', borderRight: '1px solid #162438' }}
    >

      {/* ── Brand header ── */}
      <div
        className="px-6 py-5 flex items-center gap-3"
        style={{ borderBottom: '1px solid #253D57' }}
      >
        <PixelMark />
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[2px] text-[#8BB4D4]">
            ISSATSO
          </p>
          <p className="text-[9px] text-[#3D607F] tracking-wide mt-0.5">
            Gestion universitaire
          </p>
        </div>
      </div>

      {/* ── Nav section label ── */}
      <div className="px-6 pt-7 pb-3">
        <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#3D607F]">
          Navigation
        </p>
      </div>

      {/* ── Nav items ── */}
      <nav className="flex-1 px-3">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 mb-0.5 text-xs font-medium uppercase tracking-wider transition-colors duration-150 ${
                isActive
                  ? 'bg-[#5B8DB8] text-white'
                  : 'text-[#5B7A94] hover:bg-[#253D57] hover:text-[#8BB4D4]'
              }`
            }
            style={{ borderRadius: 0 }}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* ── User footer ── */}
      <div
        className="px-3 py-4"
        style={{ borderTop: '1px solid #253D57' }}
      >
        {/* Avatar + name */}
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div
            className="w-7 h-7 flex items-center justify-center text-[10px] font-bold shrink-0"
            style={{
              background: '#253D57',
              color: '#8BB4D4',
              border: '1px solid #3D607F',
            }}
          >
            {getInitiales(user?.nom, user?.prenom)}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#D6E4F0] truncate">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-[9px] text-[#3D607F] truncate">{user?.email}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 text-[11px] uppercase tracking-wider text-[#3D607F] hover:bg-[#253D57] hover:text-[#8BB4D4] transition-colors duration-150"
          style={{ borderRadius: 0 }}
        >
          <FiLogOut className="w-3.5 h-3.5" />
          Se déconnecter
        </button>
      </div>

    </aside>
  );
};

export default Sidebar;