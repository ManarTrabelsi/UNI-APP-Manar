import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiPlus } from 'react-icons/fi';
import { demandesService } from '../../services/demandes.service';
import useDemandes from '../../hooks/useDemandes';
import usePagination from '../../hooks/usePagination';
import PageHeader from '../../components/layout/PageHeader';
import DemandeCard from '../../components/demandes/DemandeCard';
import DemandeForm from '../../components/demandes/DemandeForm';
import FiltresBar from '../../components/demandes/FiltresBar';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';

const MesDemandesPage = () => {
  const [showForm,  setShowForm]  = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError,  setFormError]  = useState('');
  const [filtres, setFiltres] = useState({ statut: '', type: '' });
  const { page, nextPage, prevPage, goToPage, resetPage } = usePagination();

  const { demandes, total, totalPages, loading, error, refetch } = useDemandes(
    demandesService.mesDemandes,
    { ...filtres, page, limit: 8 }
  );

  const handleFiltres = (f) => { setFiltres(f); resetPage(); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setFormError('');
    try {
      await demandesService.creer(formData);
      toast.success('Demande soumise avec succès !');
      setShowForm(false);
      refetch();
    } catch (err) {
      setFormError(err?.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSupprimer = async (id) => {
    if (!window.confirm('Annuler cette demande ?')) return;
    try {
      await demandesService.supprimer(id);
      toast.success('Demande annulée');
      refetch();
    } catch {
      toast.error('Impossible d\'annuler cette demande');
    }
  };

  return (
    <div className="p-8">
      <PageHeader title="Mes demandes" subtitle="Suivez l'état de vos demandes administratives"
        action={<Button icon={FiPlus} onClick={() => setShowForm(true)}>Nouvelle demande</Button>} />

      <FiltresBar filtres={filtres} onChange={handleFiltres} />

      {loading  && <Spinner />}
      {error    && <p className="text-red-600 text-sm">{error}</p>}
      {!loading && !error && demandes.length === 0 && (
        <EmptyState title="Aucune demande" description="Vous n'avez pas encore soumis de demande."
          action={<Button icon={FiPlus} onClick={() => setShowForm(true)}>Nouvelle demande</Button>} />
      )}
      {!loading && !error && demandes.length > 0 && (
        <>
          <div className="space-y-4">
            {demandes.map((d) => (
              <DemandeCard key={d._id} demande={d} onSupprimer={handleSupprimer} />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} total={total} limit={8}
            onPrev={prevPage} onNext={nextPage} onPage={goToPage} />
        </>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setFormError(''); }} title="Nouvelle demande">
        <DemandeForm onSubmit={handleSubmit} loading={submitting} error={formError} />
      </Modal>
    </div>
  );
};

export default MesDemandesPage;