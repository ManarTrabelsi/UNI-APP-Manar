import React, { useState, useEffect } from 'react';
import { FiFolder, FiFileText, FiDownload, FiPlus, FiTrash2, FiFilter, FiSearch } from 'react-icons/fi';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import PageHeader from '../../components/layout/PageHeader';
import Spinner from '../../components/ui/Spinner';

const CoursPage = () => {
  const { user } = useAuth();
  const [cours, setCours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreModule, setFiltreModule] = useState('Tous');

  useEffect(() => {
    fetchCours();
  }, [filtreModule]);

  const fetchCours = async () => {
    try {
      setLoading(true);
      const endpoint = user.role === 'enseignant' ? '/cours/mes-cours' : '/cours';
      const res = await api.get(endpoint, { params: { module: filtreModule !== 'Tous' ? filtreModule : undefined } });
      if (res.data.success) setCours(res.data.cours);
    } catch (err) {
      toast.error("Erreur lors du chargement des cours");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (path, titre) => {
    // Force le téléchargement du fichier via l'URL complète du backend
    const url = `${process.env.REACT_APP_API_URL.replace('/api', '')}${path}`;
    window.open(url, '_blank');
  };

  const filteredCours = cours.filter(c => 
    c.titre.toLowerCase().includes(search.toLowerCase()) || 
    c.module.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="h-96 flex items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title="Supports de Cours" 
        subtitle="Accédez aux ressources pédagogiques et documents partagés par vos enseignants."
        icon={FiFolder}
      >
        {user.role === 'enseignant' && (
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
            <FiPlus /> Déposer un cours
          </button>
        )}
      </PageHeader>

      <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-6">
        
        {/* Barre de Recherche et Filtres */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <div className="relative w-full md:w-96">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Rechercher un support..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <FiFilter className="text-slate-400" />
            <select 
              className="bg-slate-50 border-none rounded-xl text-sm py-2 px-4 focus:ring-2 focus:ring-blue-500 cursor-pointer"
              onChange={(e) => setFiltreModule(e.target.value)}
            >
              <option value="Tous">Tous les modules</option>
              <option value="informatique">Informatique</option>
              <option value="mathematiques">Mathématiques</option>
              <option value="reseaux">Réseaux</option>
              <option value="genie_logiciel">Génie Logiciel</option>
            </select>
          </div>
        </div>

        {/* Grille des Cours */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCours.map((item) => (
            <div key={item._id} className="group bg-white border border-slate-200 rounded-3xl p-5 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-50/50 transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                 <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-slate-100 text-slate-500 rounded-lg">
                   {item.niveau}
                 </span>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <FiFileText size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors capitalize">
                    {item.titre}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 font-medium capitalize">
                    {item.module.replace('_', ' ')}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Enseignant</span>
                  <span className="text-xs font-semibold text-slate-600">
                    {item.enseignant?.nom} {item.enseignant?.prenom}
                  </span>
                </div>
                
                <button 
                  onClick={() => handleDownload(item.fichierSupport, item.titre)}
                  className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-blue-600 transition-all shadow-lg active:scale-95"
                  title="Télécharger"
                >
                  <FiDownload size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredCours.length === 0 && (
          <div className="text-center py-20">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
               <FiFolder size={32} className="text-slate-300" />
            </div>
            <h3 className="text-slate-600 font-bold">Aucun document trouvé</h3>
            <p className="text-slate-400 text-sm">Réessayez avec d'autres filtres ou une autre recherche.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursPage;