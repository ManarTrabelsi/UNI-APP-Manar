import React, { useState, useRef, useEffect } from 'react';
import { FiBell, FiUser, FiHelpCircle, FiLogOut, FiChevronDown, FiMail, FiSettings } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getInitiales, labelRole } from '../../utils/helpers';

const Header = ({ title }) => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  
  // Simuler des notifications non lues
  const [hasUnreadNotifications] = useState(true);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-8 bg-white/80 backdrop-blur-sm border-b border-slate-100 shadow-sm sticky top-0 z-50">
      {/* Left section */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
          <h2 className="text-[11px] font-black uppercase tracking-[2px] text-slate-400">
            {title}
          </h2>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 text-slate-400 hover:text-blue-600 transition-all duration-200 hover:bg-blue-50 rounded-lg"
          >
            <FiBell size={18} />
            {hasUnreadNotifications && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full animate-pulse" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/60 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-700">Notifications</p>
                <p className="text-[10px] text-slate-400">3 nouvelles notifications</p>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer">
                    <p className="text-xs font-medium text-slate-700">Nouveau cours disponible</p>
                    <p className="text-[10px] text-slate-400 mt-1">Il y a {i} heure{i > 1 ? 's' : ''}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2 border-t border-slate-100">
                <button className="w-full text-center text-[11px] font-semibold text-blue-600 hover:text-blue-700">
                  Voir toutes les notifications
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-slate-200" />

        {/* User dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-3 p-1 rounded-full hover:bg-slate-50 transition-all duration-200 group"
          >
            {/* Avatar avec gradient */}
            <div className="relative">
              <div className="w-9 h-9 bg-gradient-to-br from-slate-700 to-slate-800 text-white flex items-center justify-center rounded-full text-[11px] font-bold uppercase shadow-md">
                {getInitiales(user?.nom, user?.prenom)}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
            </div>

            <div className="hidden md:block text-left">
              <p className="text-xs font-bold text-slate-900 leading-tight">
                {user?.prenom} {user?.nom}
              </p>
              <p className="text-[9px] text-slate-500 font-medium tracking-wide">
                {labelRole(user?.role)}
              </p>
            </div>
            <FiChevronDown 
              size={14} 
              className={`text-slate-400 transition-all duration-200 ${isOpen ? 'rotate-180' : 'group-hover:rotate-180'}`} 
            />
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/60 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              {/* User info */}
              <div className="px-4 py-3 border-b border-slate-100 mb-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-800 text-white flex items-center justify-center rounded-full text-xs font-bold shadow-md">
                    {getInitiales(user?.nom, user?.prenom)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {user?.prenom} {user?.nom}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                    <p className="text-[9px] font-semibold text-blue-600 mt-0.5">
                      {labelRole(user?.role)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors group">
                <FiUser size={14} className="group-hover:scale-110 transition-transform" />
                <span>Mon Profil</span>
              </button>
              
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors group">
                <FiMail size={14} className="group-hover:scale-110 transition-transform" />
                <span>Messages</span>
              </button>

              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors group">
                <FiSettings size={14} className="group-hover:scale-110 transition-transform" />
                <span>Paramètres</span>
              </button>
              
              <button className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors group">
                <FiHelpCircle size={14} className="group-hover:scale-110 transition-transform" />
                <span>Centre d'aide</span>
              </button>

              <div className="h-px bg-slate-100 my-1" />

              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors group"
              >
                <FiLogOut size={14} className="group-hover:translate-x-1 transition-transform" />
                <span>Déconnexion</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;