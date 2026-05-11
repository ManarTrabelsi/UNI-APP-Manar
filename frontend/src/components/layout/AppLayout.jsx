import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const AppLayout = () => {
  const location = useLocation();

  // Fonction pour obtenir un titre lisible depuis le chemin
  const getPageTitle = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1];
    
    const titles = {
      dashboard: 'Tableau de bord',
      cours: 'Mes cours',
      'emploi-du-temps': 'Emploi du temps',
      actualites: 'Actualités',
      'mes-demandes': 'Mes demandes',
      devoirs: 'Devoirs',
      profile: 'Mon profil',
      powerbi: 'Power BI'
    };
    
    return titles[lastSegment] || lastSegment?.charAt(0).toUpperCase() + lastSegment?.slice(1) || 'Accueil';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar avec transition */}
      <Sidebar />

      {/* Zone de contenu principale */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header title={getPageTitle()} />

        {/* Contenu scrollable avec animation d'entrée */}
        <main className="flex-1 overflow-y-auto">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;