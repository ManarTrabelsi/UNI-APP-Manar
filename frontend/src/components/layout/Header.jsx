import React from 'react';
import { FiBell } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { labelRole } from '../../utils/helpers';

const Header = ({ title }) => {
  const { user } = useAuth();

  return (
    <header
      className="flex items-center justify-between px-8 py-4 bg-white"
      style={{ borderBottom: '1px solid #EDE9E4' }}
    >
      {/* Page title with left accent */}
      <div className="flex items-center gap-4">
        <div style={{ width: 3, height: 20, background: '#5B8DB8', borderRadius: 0 }} />
        <h1 className="text-sm font-semibold uppercase tracking-[1.5px] text-issatso-navy">
          {title}
        </h1>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-6">
        {/* Bell */}
        <button
          className="relative text-issatso-muted hover:text-issatso-navy transition-colors"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <FiBell className="w-4 h-4" />
          {/* Notification dot */}
          <span
            className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full"
            style={{ background: '#5B8DB8' }}
          />
        </button>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: '#EDE9E4' }} />

        {/* User info */}
        <div className="text-right">
          <p className="text-xs font-medium text-issatso-navy">
            {user?.prenom} {user?.nom}
          </p>
          <p className="text-[10px] text-issatso-muted mt-0.5 uppercase tracking-wide">
            {labelRole(user?.role)}
          </p>
        </div>
      </div>
    </header>
  );
};

export default Header;