import React from 'react';
import { FiBarChart2, FiMaximize2 } from 'react-icons/fi';

const DashboardPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <FiBarChart2 className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Tableau de bord Power BI</h1>
              <p className="text-slate-600">Visualisez vos données et analyses en temps réel</p>
            </div>
          </div>
        </div>

        {/* Power BI Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Toolbar */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-slate-700">Rapport en direct</span>
            </div>
            <button
              onClick={() => window.open('https://app.powerbi.com/view?r=eyJrIjoiMGFhNGU3ODAtZTBiMC00OGVlLWFiYjctZWQyZDUyNmZhMTFlIiwidCI6ImRiZDY2NjRkLTRlYjktNDZlYi05OWQ4LTVjNDNiYTE1M2M2MSIsImMiOjl9', '_blank')}
              className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 rounded-lg border border-slate-300 hover:bg-slate-50 hover:border-slate-400 transition-all duration-200 text-sm font-medium"
            >
              <FiMaximize2 size={16} />
              <span>Plein écran</span>
            </button>
          </div>

          {/* Power BI Iframe */}
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <iframe
              title="uniapp"
              src="https://app.powerbi.com/view?r=eyJrIjoiMGFhNGU3ODAtZTBiMC00OGVlLWFiYjctZWQyZDUyNmZhMTFlIiwidCI6ImRiZDY2NjRkLTRlYjktNDZlYi05OWQ4LTVjNDNiYTE1M2M2MSIsImMiOjl9"
              frameBorder="0"
              allowFullScreen={true}
              className="absolute top-0 left-0 w-full h-full"
            />
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-lg">💡</span>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 mb-1">Astuce</h3>
              <p className="text-sm text-blue-800">
                Utilisez le bouton "Plein écran" pour une meilleure expérience de visualisation. 
                Vous pouvez interagir avec les graphiques et filtres directement dans le rapport.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;