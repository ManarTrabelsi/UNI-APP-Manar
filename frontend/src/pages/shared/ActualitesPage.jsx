import React, { useState } from 'react';
import { FiPlus, FiRss, FiFilter } from 'react-icons/fi';
import useActualites from '../../hooks/useActualites';
import { actualitesService } from '../../services/actualites.service';

// Import des composants UI unifiés
import PageHeader from '../../components/layout/PageHeader';
import ActualiteCard from '../../components/actualites/ActualiteCard';
import ActualiteModal from '../../components/actualites/ActualiteModal';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { toast } from 'react-toastify';

const ActualitesPage = ({ userRole }) => {
  const isAdmin = ['admin', 'agent_scolarite'].includes(userRole);
  
  const [filtres, setFiltres] = useState({ categorie: '' });
  const { actualites, loading, refetch } = useActualites(filtres);
  
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleToggleVisible = async (id) => {
    try {
      await actualitesService.toggleVisible(id);
      refetch();
      toast.info("Visibilité mise à jour");
    } catch (err) { 
      toast.error("Erreur de modification"); 
    }
  };

  const handleCreate = async (formData) => {
    setSubmitting(true);
    try {
      await actualitesService.publier(formData);
      toast.success("Actualité publiée !");
      setShowModal(false);
      refetch();
    } catch (err) {
      toast.error("Erreur lors de la publication");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* CORRECTION : On utilise la prop action={} pour que le bouton apparaisse à droite */}
      <PageHeader 
        title="Actualités ISSATSO" 
        subtitle="Restez informé des derniers événements et annonces académiques."
        icon={FiRss}
        action={
          isAdmin && (
            <Button 
              variant="primary" 
              icon={FiPlus} 
              onClick={() => setShowModal(true)}
            >
              Publier
            </Button>
          )
        }
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-6">
        
        {/* --- FILTRES --- */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
          <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400">
            <FiFilter size={14} />
          </div>
          <div className="flex gap-2">
            {['', 'general', 'examen', 'evenement', 'inscription'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFiltres({ ...filtres, categorie: cat })}
                className={`px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all ${
                  filtres.categorie === cat 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-100' 
                  : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat || 'Tout'}
              </button>
            ))}
          </div>
        </div>

        {/* --- GRILLE DE NEWS --- */}
        <div className="relative">
          {loading ? (
            <div className="py-20 flex justify-center"><Spinner /></div>
          ) : (
            <>
              {actualites.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {actualites.map((act, index) => (
                    <div 
                      key={act._id} 
                      className="animate-in fade-in slide-in-from-bottom-4" 
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <ActualiteCard 
                        actualite={act} 
                        isAdmin={isAdmin} 
                        onToggleVisible={handleToggleVisible}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <p className="text-slate-400 font-medium italic">Aucune actualité trouvée.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ActualiteModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)} 
        onSubmit={handleCreate}
        loading={submitting}
      />
    </div>
  );
};

export default ActualitesPage;