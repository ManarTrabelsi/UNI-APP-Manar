import React from 'react';
import { FiBell } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { labelRole } from '../../utils/helpers';

const Header = ({ title }) => {
  const { user } = useAuth();
  return (
    <header className="bg-white border-b border-secondary-100 px-8 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-secondary-900">{title}</h1>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-secondary-500 hover:text-secondary-700 hover:bg-secondary-100 rounded-lg transition-colors">
          <FiBell className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-sm font-medium text-secondary-900">{user?.prenom} {user?.nom}</p>
            <p className="text-xs text-secondary-500">{labelRole(user?.role)}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;