import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiFileText, FiUser, FiMail, FiCalendar, FiArrowRight, FiPaperclip } from 'react-icons/fi';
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
      toast.error(err?.response?.data?.message || 'Erreur technique');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-8 space-y-6">
      <PageHeader
        title="Demandes Étudiants"
        subtitle="Espace d'administration pour le traitement des dossiers"
      />

      <FiltresBar filtres={filtres} onChange={handleFiltres} showSearch />

      {loading && (
        <div className="py-20 flex justify-center italic text-slate-400">
          <Spinner text="Synchronisation des dossiers..." />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-xl animate-in fade-in slide-in-from-left-2">
          <p className="text-sm font-bold text-red-700">{error}</p>
        </div>
      )}

      {!loading && !error && demandes.length === 0 && (
        <EmptyState
          title="Aucune demande trouvée"
          description="Votre recherche ne correspond à aucun dossier déposé."
        />
      )}

      {!loading && !error && demandes.length > 0 && (
        <div className="animate-in fade-in duration-500">
          <div className="grid grid-cols-1 gap-3 mb-8">
            {demandes.map(d => (
              <DemandeCard key={d._id} demande={d} showEtudiant onVoir={handleVoir} />
            ))}
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <Pagination
              page={page} totalPages={totalPages} total={total} limit={10}
              onPrev={prevPage} onNext={nextPage} onPage={goToPage}
            />
          </div>
        </div>
      )}

      {/* ── Detail Modal ── */}
      <Modal
        isOpen={!!selectedDemande}
        onClose={() => { setSelectedDemande(null); setShowStatut(false); }}
        title="Consultation du Dossier"
        size="lg"
      >
        {selectedDemande && (
          <div className="space-y-6">
            
            {/* Header Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3">
                 <div className="flex items-center gap-2 text-slate-400">
                    <FiUser size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Identité Étudiant</span>
                 </div>
                 <div>
                    <p className="text-sm font-bold text-slate-900 leading-tight">
                      {selectedDemande.etudiant?.prenom} {selectedDemande.etudiant?.nom}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium italic">
                       <FiMail size={12}/> {selectedDemande.etudiant?.email}
                    </p>
                 </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col gap-3">
                 <div className="flex items-center gap-2 text-slate-400">
                    <FiCalendar size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Détails Administratifs</span>
                 </div>
                 <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-bold text-slate-700">{labelType(selectedDemande.type)}</p>
                      <p className="text-[10px] text-slate-400 font-medium">Déposé le {formatDate(selectedDemande.createdAt)}</p>
                    </div>
                    <Badge type="statut" value={selectedDemande.statut} />
                 </div>
              </div>
            </div>

            {/* Description Section */}
            <div className="px-1">
              <div className="flex items-center gap-2 mb-3 text-slate-400">
                <FiFileText size={16} />
                <h4 className="text-[10px] font-black uppercase tracking-widest">Description du dossier</h4>
              </div>
              <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm text-sm text-slate-700 leading-relaxed font-medium italic">
                "{selectedDemande.description}"
              </div>
            </div>

            {/* Attachment Link */}
            {selectedDemande.fichierJoint && (
              <a
                href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${selectedDemande.fichierJoint}`}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between p-4 bg-blue-50/50 rounded-2xl border border-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-xl text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <FiPaperclip size={18} />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-tight">Accéder aux pièces justificatives</span>
                </div>
                <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </a>
            )}

            {/* Treatment Panel */}
            {!['traitee', 'refusee'].includes(selectedDemande.statut) && !showStatut && (
              <div className="pt-2 border-t border-slate-50">
                 <Button
                    onClick={() => setShowStatut(true)}
                    className="w-full py-4 shadow-xl shadow-blue-900/10 font-black text-xs"
                    icon={FiArrowRight}
                 >
                    DÉBUTER LE TRAITEMENT
                 </Button>
              </div>
            )}

            {showStatut && (
              <div className="pt-6 border-t border-slate-100 animate-in slide-in-from-top-4 duration-300">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-1.5 h-4 bg-blue-500 rounded-full" />
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900">
                    Formulaire de décision
                  </h3>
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