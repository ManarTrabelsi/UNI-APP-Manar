import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiFileText, FiUser, FiMail, FiExternalLink, FiSettings } from 'react-icons/fi';
import { demandesService } from '../../services/demandes.service';
import useDemandes from '../../hooks/useDemandes';
import usePagination from '../../hooks/usePagination';
import useDebounce from '../../hooks/useDebounce';
import PageHeader from '../../components/layout/PageHeader';
import DemandeCard from '../../components/demandes/DemandeCard';
import StatutForm from '../../components/demandes/StatutForm';
import FiltresBar from '../../components/demandes/FiltresBar';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { formatDate, labelType } from '../../utils/helpers';

const DemandesAgentPage = () => {
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [showStatut, setShowStatut] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filtres, setFiltres] = useState({ statut: '', type: '', search: '' });
  const { page, nextPage, prevPage, goToPage, resetPage } = usePagination();

  const searchDebounce = useDebounce(filtres.search);

  const { demandes, total, totalPages, loading, error, refetch } = useDemandes(
    demandesService.toutes,
    { statut: filtres.statut, type: filtres.type, search: searchDebounce, page, limit: 10 }
  );

  const handleFiltres = (f) => { setFiltres(f); resetPage(); };

  const handleVoir = (d) => { setSelectedDemande(d); };

  const handleStatut = async (data) => {
    setSubmitting(true);
    try {
      await demandesService.changerStatut(selectedDemande._id, data);
      toast.success('Dossier mis à jour avec succès');
      setShowStatut(false);
      setSelectedDemande(null);
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la mise à jour');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Demandes" 
        subtitle="Consultez et traitez les dossiers académiques des étudiants" 
      />
      
      <FiltresBar filtres={filtres} onChange={handleFiltres} showSearch />

      {loading && (
        <div className="py-20 flex justify-center">
          <Spinner text="Récupération des dossiers..." />
        </div>
      )}

      {error && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm font-bold flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          {error}
        </div>
      )}

      {!loading && !error && demandes.length === 0 && (
        <EmptyState 
          title="Aucun résultat" 
          description="Ajustez vos filtres ou votre recherche pour trouver des dossiers." 
        />
      )}

      {!loading && !error && demandes.length > 0 && (
        <div className="animate-in fade-in duration-500">
          <div className="grid grid-cols-1 gap-4 mb-8">
            {demandes.map((d) => (
              <DemandeCard 
                key={d._id} 
                demande={d} 
                showEtudiant 
                onVoir={handleVoir} 
              />
            ))}
          </div>
          
          <Pagination 
            page={page} 
            totalPages={totalPages} 
            total={total} 
            limit={10}
            onPrev={prevPage} 
            onNext={nextPage} 
            onPage={goToPage} 
          />
        </div>
      )}

      {/* Modal de Traitement */}
      <Modal 
        isOpen={!!selectedDemande} 
        onClose={() => { setSelectedDemande(null); setShowStatut(false); }}
        title="Traitement du Dossier" 
        size="lg"
      >
        {selectedDemande && (
          <div className="space-y-6">
            {/* Infos Étudiant Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center gap-3 text-slate-400">
                  <FiUser size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Demandeur</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 leading-none">
                    {selectedDemande.etudiant?.prenom} {selectedDemande.etudiant?.nom}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <FiMail size={12} /> {selectedDemande.etudiant?.email}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center gap-3 text-slate-400">
                  <FiSettings size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Détails de l'acte</span>
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-bold text-slate-700">{labelType(selectedDemande.type)}</p>
                  <Badge type="statut" value={selectedDemande.statut} />
                </div>
              </div>
            </div>

            {/* Description Body */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3 text-blue-600">
                <FiFileText size={16} />
                <h4 className="text-xs font-black uppercase tracking-widest">Description du dossier</h4>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed italic">
                "{selectedDemande.description}"
              </p>
              <p className="text-[10px] text-slate-400 mt-4 font-bold">
                DÉPOSÉ LE {formatDate(selectedDemande.createdAt).toUpperCase()}
              </p>
            </div>

            {/* Pièce Jointe */}
            {selectedDemande.fichierJoint && (
              <a 
                href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${selectedDemande.fichierJoint}`} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-100 text-blue-700 group hover:bg-blue-600 hover:text-white transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg text-blue-600 group-hover:text-blue-600">
                    <FiFileText size={18} />
                  </div>
                  <span className="text-sm font-bold">Consulter la pièce jointe</span>
                </div>
                <FiExternalLink size={18} />
              </a>
            )}

            {/* Actions de Traitement */}
            {!['traitee','refusee'].includes(selectedDemande.statut) && !showStatut && (
              <div className="pt-4">
                <Button 
                  onClick={() => setShowStatut(true)}
                  className="w-full py-4 shadow-xl shadow-blue-900/10"
                >
                  Ouvrir le panneau de décision
                </Button>
              </div>
            )}

            {showStatut && (
              <div className="border-t border-slate-100 pt-6 animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-4 bg-blue-500 rounded-full" />
                  <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">Décision Administrative</h3>
                </div>
                <StatutForm 
                  onSubmit={handleStatut} 
                  loading={submitting} 
                  onCancel={() => setShowStatut(false)} 
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DemandesAgentPage;