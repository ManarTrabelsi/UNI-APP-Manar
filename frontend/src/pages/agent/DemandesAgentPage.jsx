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
  const [submitting,      setSubmitting]      = useState(false);
  const [filtres, setFiltres] = useState({ statut: '', type: '', search: '' });
  const { page, nextPage, prevPage, goToPage, resetPage } = usePagination();

  const searchDebounce = useDebounce(filtres.search);

  const { demandes, total, totalPages, loading, error, refetch } = useDemandes(
    demandesService.toutes,
    { statut: filtres.statut, type: filtres.type, search: searchDebounce, page, limit: 10 },
  );

  const handleFiltres = (f) => { setFiltres(f); resetPage(); };
  const handleVoir    = (d) => { setSelectedDemande(d); };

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
    <div className="p-8" style={{ background: '#F0EDE8', minHeight: '100vh' }}>
      <PageHeader
        title="Demandes étudiants"
        subtitle="Gérez et traitez les demandes administratives"
      />

      <FiltresBar filtres={filtres} onChange={handleFiltres} showSearch />

      {loading && <Spinner />}
      {error   && (
        <div
          className="text-xs text-red-700 px-4 py-3 mb-4"
          style={{ background: '#FEF2F2', borderLeft: '3px solid #DC2626' }}
        >
          {error}
        </div>
      )}

      {!loading && !error && demandes.length === 0 && (
        <EmptyState
          title="Aucune demande"
          description="Aucune demande ne correspond aux filtres sélectionnés."
        />
      )}

      {!loading && !error && demandes.length > 0 && (
        <>
          <div className="space-y-2">
            {demandes.map(d => (
              <DemandeCard key={d._id} demande={d} showEtudiant onVoir={handleVoir} />
            ))}
          </div>
          <Pagination
            page={page} totalPages={totalPages} total={total} limit={10}
            onPrev={prevPage} onNext={nextPage} onPage={goToPage}
          />
        </>
      )}

      {/* ── Detail modal ── */}
      <Modal
        isOpen={!!selectedDemande}
        onClose={() => { setSelectedDemande(null); setShowStatut(false); }}
        title="Détail de la demande"
        size="lg"
      >
        {selectedDemande && (
          <div className="space-y-5">

            {/* Info grid */}
            <div
              className="grid grid-cols-2 gap-x-8 gap-y-4 p-4"
              style={{ background: '#F5F2EF' }}
            >
              {[
                { label: 'Étudiant', value: `${selectedDemande.etudiant?.prenom} ${selectedDemande.etudiant?.nom}` },
                { label: 'Email',    value: selectedDemande.etudiant?.email },
                { label: 'Type',     value: labelType(selectedDemande.type) },
                { label: 'Date',     value: formatDate(selectedDemande.createdAt) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-[10px] uppercase tracking-[1px] text-issatso-muted mb-1">{label}</p>
                  <p className="text-xs font-medium text-issatso-navy">{value}</p>
                </div>
              ))}
              <div>
                <p className="text-[10px] uppercase tracking-[1px] text-issatso-muted mb-1">Statut</p>
                <Badge type="statut" value={selectedDemande.statut} />
              </div>
            </div>

            {/* Description */}
            <div>
              <p className="text-[10px] uppercase tracking-[1px] text-issatso-muted mb-2">Description</p>
              <p className="text-xs text-issatso-navy leading-relaxed">{selectedDemande.description}</p>
            </div>

            {/* Attachment */}
            {selectedDemande.fichierJoint && (
              <a
                href={`http://localhost:5000${selectedDemande.fichierJoint}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[11px] text-issatso-steel hover:text-issatso-navy transition-colors uppercase tracking-wide"
              >
                → Voir la pièce jointe
              </a>
            )}

            {/* Process button */}
            {!['traitee', 'refusee'].includes(selectedDemande.statut) && !showStatut && (
              <button
                onClick={() => setShowStatut(true)}
                className="btn-primary w-full"
              >
                <span>Traiter cette demande</span>
                <span>→</span>
              </button>
            )}

            {/* Status form */}
            {showStatut && (
              <div style={{ borderTop: '1px solid #EDE9E4', paddingTop: 20 }}>
                <p className="text-[10px] uppercase tracking-[1px] text-issatso-muted mb-4">
                  Changer le statut
                </p>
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