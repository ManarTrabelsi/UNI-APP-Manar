import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FiPlus, FiAlertCircle, FiLayers } from 'react-icons/fi';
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
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [filtres, setFiltres] = useState({ statut: '', type: '' });
  
  const { page, nextPage, prevPage, goToPage, resetPage } = usePagination();

  const { demandes, total, totalPages, loading, error, refetch } = useDemandes(
    demandesService.mesDemandes,
    { ...filtres, page, limit: 8 }
  );

  const handleFiltres = (f) => {
    setFiltres(f);
    resetPage();
  };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setFormError('');
    try {
      await demandesService.creer(formData);
      toast.success('Votre demande a été soumise avec succès');
      setShowForm(false);
      refetch();
    } catch (err) {
      setFormError(err?.response?.data?.message || 'Une erreur est survenue lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSupprimer = async (id) => {
    if (!window.confirm('Voulez-vous vraiment annuler et supprimer cette demande ?')) return;
    try {
      await demandesService.supprimer(id);
      toast.success('Demande annulée');
      refetch();
    } catch {
      toast.error('Impossible d\'annuler cette demande pour le moment');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-8 space-y-8 animate-in fade-in duration-500">
      
      {/* En-tête avec bouton d'action stylisé */}
      <PageHeader 
        title="Mes Demandes" 
        subtitle="Suivez l'évolution de vos requêtes administratives en temps réel"
        action={
          <Button 
            icon={FiPlus} 
            onClick={() => setShowForm(true)}
            className="shadow-lg shadow-blue-900/10 py-5 px-6"
          >
            Nouvelle demande
          </Button>
        } 
      />

      {/* Barre de navigation interne / Filtres */}
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
        <FiltresBar filtres={filtres} onChange={handleFiltres} />
      </div>

      {loading && (
        <div className="py-24 flex justify-center">
          <Spinner text="Chargement de vos dossiers..." />
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-medium">
          <FiAlertCircle size={18} />
          {error}
        </div>
      )}

      {!loading && !error && demandes.length === 0 && (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 py-16">
          <EmptyState 
            title="Aucun dossier en cours" 
            description="Vous n'avez soumis aucune demande administrative pour le moment."
            action={
              <Button 
                variant="secondary" 
                icon={FiPlus} 
                onClick={() => setShowForm(true)}
              >
                Créer ma première demande
              </Button>
            } 
          />
        </div>
      )}

      {!loading && !error && demandes.length > 0 && (
        <div className="space-y-6">
          {/* Grille de cartes */}
          <div className="grid grid-cols-1 gap-4">
            {demandes.map((d) => (
              <DemandeCard 
                key={d._id} 
                demande={d} 
                onSupprimer={handleSupprimer} 
              />
            ))}
          </div>

          {/* Pagination optimisée */}
          <div className="pt-4 border-t border-slate-100">
            <Pagination 
              page={page} 
              totalPages={totalPages} 
              total={total} 
              limit={8}
              onPrev={prevPage} 
              onNext={nextPage} 
              onPage={goToPage} 
            />
          </div>
        </div>
      )}

      {/* Modal de création */}
      <Modal 
        isOpen={showForm} 
        onClose={() => { setShowForm(false); setFormError(''); }} 
        title="Soumettre une nouvelle demande"
        size="md"
      >
        <div className="mb-6 flex items-center gap-3 p-4 bg-blue-50 rounded-2xl text-blue-700">
          <FiLayers size={20} />
          <p className="text-xs font-medium">
            Assurez-vous de joindre les documents nécessaires pour accélérer le traitement.
          </p>
        </div>
        
        <DemandeForm 
          onSubmit={handleSubmit} 
          loading={submitting} 
          error={formError} 
        />
      </Modal>
    </div>
  );
};

export default MesDemandesPage;