import React, { useState } from 'react';
import { toast } from 'react-toastify';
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
import { formatDate, labelType } from '../../utils/helpers';

const DemandesAgentPage = () => {
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [showStatut,      setShowStatut]      = useState(false);
  const [submitting,      setSubmitting]       = useState(false);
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
      toast.success('Statut mis à jour');
      setShowStatut(false);
      setSelectedDemande(null);
      refetch();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8">
      <PageHeader title="Demandes étudiants" subtitle="Gérez et traitez les demandes administratives" />
      <FiltresBar filtres={filtres} onChange={handleFiltres} showSearch />

      {loading  && <Spinner />}
      {error    && <p className="text-red-600 text-sm">{error}</p>}
      {!loading && !error && demandes.length === 0 && (
        <EmptyState title="Aucune demande" description="Aucune demande ne correspond aux filtres sélectionnés." />
      )}
      {!loading && !error && demandes.length > 0 && (
        <>
          <div className="space-y-4">
            {demandes.map((d) => (
              <DemandeCard key={d._id} demande={d} showEtudiant onVoir={handleVoir} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} total={total} limit={10}
            onPrev={prevPage} onNext={nextPage} onPage={goToPage} />
        </>
      )}

      {/* Modal détail + traitement */}
      <Modal isOpen={!!selectedDemande} onClose={() => { setSelectedDemande(null); setShowStatut(false); }}
        title="Détail de la demande" size="lg">
        {selectedDemande && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-secondary-500">Étudiant</p><p className="font-medium">{selectedDemande.etudiant?.prenom} {selectedDemande.etudiant?.nom}</p></div>
              <div><p className="text-secondary-500">Email</p><p className="font-medium">{selectedDemande.etudiant?.email}</p></div>
              <div><p className="text-secondary-500">Type</p><p className="font-medium">{labelType(selectedDemande.type)}</p></div>
              <div><p className="text-secondary-500">Date</p><p className="font-medium">{formatDate(selectedDemande.createdAt)}</p></div>
              <div><p className="text-secondary-500">Statut</p><Badge type="statut" value={selectedDemande.statut} /></div>
            </div>
            <div className="bg-secondary-50 rounded-lg p-4">
              <p className="text-secondary-500 text-xs mb-1">Description</p>
              <p className="text-sm text-secondary-800">{selectedDemande.description}</p>
            </div>
            {selectedDemande.fichierJoint && (
              <a href={`http://localhost:5000${selectedDemande.fichierJoint}`} target="_blank" rel="noreferrer"
                className="text-primary-600 text-sm hover:underline flex items-center gap-1">Voir la pièce jointe</a>
            )}
            {!['traitee','refusee'].includes(selectedDemande.statut) && !showStatut && (
              <button onClick={() => setShowStatut(true)}
                className="btn-primary w-full justify-center">Traiter cette demande</button>
            )}
            {showStatut && (
              <div className="border-t border-secondary-100 pt-4">
                <h3 className="text-sm font-medium text-secondary-700 mb-3">Changer le statut</h3>
                <StatutForm onSubmit={handleStatut} loading={submitting} onCancel={() => setShowStatut(false)} />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DemandesAgentPage;