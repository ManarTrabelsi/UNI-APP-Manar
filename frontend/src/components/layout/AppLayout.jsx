import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const AppLayout = () => {
  const location = useLocation();

  // Fonction simple pour transformer le chemin en titre (ex: /admin/users -> Users)
  const getPageTitle = () => {
    const path = location.pathname.split('/').pop();
    return path ? path.charAt(0).toUpperCase() + path.slice(1) : 'Dashboard';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8F9FA] font-sans">
      {/* Sidebar fixe */}
      <div className="shrink-0 h-full">
        <Sidebar />
      </div>

      {/* Zone de contenu : Header + Page */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Header en haut, toujours visible */}
        <Header title={getPageTitle()} />

        {/* Contenu de la page avec scroll indépendant */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;