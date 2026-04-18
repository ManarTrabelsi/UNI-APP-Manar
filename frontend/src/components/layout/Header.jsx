import React, { useState, useRef, useEffect } from 'react';
import { FiBell, FiUser, FiHelpCircle, FiLogOut, FiChevronDown } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitiales, labelRole } from '../../utils/helpers';

const Header = ({ title }) => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-white border-b border-slate-100 font-sans sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <h2 className="text-[11px] font-black uppercase tracking-[2px] text-slate-400">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-5">
        <button className="relative p-2 text-slate-400 hover:text-blue-600 transition-colors">
          <FiBell size={18} />
          <span className="absolute top-2 right-2.5 w-2 h-2 bg-blue-600 border-2 border-white rounded-full" />
        </button>

        <div className="w-px h-6 bg-slate-100" />

        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-3 p-1 rounded-full hover:bg-slate-50 transition-all"
          >
            {/* AVATAR CERCLE ICI */}
            <div className="w-9 h-9 bg-[#1B2D42] text-white flex items-center justify-center rounded-full text-[10px] font-bold uppercase border-2 border-slate-50 shadow-sm">
              {getInitiales(user?.nom, user?.prenom)}
            </div>

            <div className="hidden md:block text-left mr-1">
              <p className="text-xs font-bold text-slate-900 leading-none">
                {user?.prenom} {user?.nom}
              </p>
              <p className="text-[9px] text-slate-500 uppercase mt-1 font-medium tracking-tight">
                {labelRole(user?.role)}
              </p>
            </div>
            <FiChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/60 py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-50 mb-1 flex items-center gap-3">
                 {/* Rappel de l'avatar dans le menu */}
                <div className="w-8 h-8 bg-[#1B2D42]/10 text-[#1B2D42] flex items-center justify-center rounded-full text-[9px] font-black">
                  {getInitiales(user?.nom, user?.prenom)}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 leading-none">{user?.prenom}</p>
                  <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{user?.email}</p>
                </div>
              </div>

              <button className="w-full flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors">
                <FiUser size={14} /> Mon Profil
              </button>
              
              <button className="w-full flex items-center gap-3 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors">
                <FiHelpCircle size={14} /> Centre d'aide
              </button>

              <div className="h-px bg-slate-50 my-1" />

              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors"
              >
                <FiLogOut size={14} /> Déconnexion
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;