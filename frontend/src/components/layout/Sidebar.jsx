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

const Sidebar = () => {
  const { user, logout } = useAuth();
  const items = navItems[user?.role] || [];

  return (
    <aside
      style={{
        width: 220,
        background: '#1B2D42',
        borderRight: '1px solid #162438',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
      }}
    >
      <div
        style={{
          padding: '20px 24px',
          borderBottom: '1px solid #253D57',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <img
          src="/logo.jpeg"
          alt="ISSATSO"
          style={{
            height: 32,
            width: 'auto',
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)',
            opacity: 0.85,
          }}
        />
      </div>

      {/* Section label */}
      <div style={{ padding: '28px 24px 12px' }}>
        <p style={{
          fontSize: 9,
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: '2px',
          color: '#3D607F',
        }}>
          Navigation
        </p>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: '0 12px' }}>
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              marginBottom: 2,
              fontSize: 11,
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              textDecoration: 'none',
              color:      isActive ? '#ffffff' : '#5B7A94',
              background: isActive ? '#5B8DB8' : 'transparent',
              transition: 'all 0.15s',
            })}
            onMouseEnter={e => {
              if (!e.currentTarget.style.background.includes('#5B8DB8')) {
                e.currentTarget.style.background = '#253D57';
                e.currentTarget.style.color = '#8BB4D4';
              }
            }}
            onMouseLeave={e => {
              if (!e.currentTarget.classList.contains('active')) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#5B7A94';
              }
            }}
          >
            <Icon style={{ width: 14, height: 14, flexShrink: 0 }} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div style={{ padding: '12px', borderTop: '1px solid #253D57' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', marginBottom: 4 }}>
          <div style={{
            width: 28, height: 28,
            background: '#253D57',
            color: '#8BB4D4',
            border: '1px solid #3D607F',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 700, flexShrink: 0,
          }}>
            {getInitiales(user?.nom, user?.prenom)}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 11, fontWeight: 500, color: '#D6E4F0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.prenom} {user?.nom}
            </p>
            <p style={{ fontSize: 9, color: '#3D607F', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.email}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%',
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 12px',
            fontSize: 11, fontWeight: 500,
            textTransform: 'uppercase', letterSpacing: '1.5px',
            color: '#3D607F',
            background: 'none', border: 'none', cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#253D57'; e.currentTarget.style.color = '#8BB4D4'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#3D607F'; }}
        >
          <FiLogOut style={{ width: 14, height: 14 }} />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;