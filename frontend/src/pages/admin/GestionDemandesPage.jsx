import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiFileText, FiRefreshCw, FiSearch, FiFilter,
  FiEye, FiCheckCircle, FiXCircle, FiClock,
  FiMessageSquare, FiPaperclip, FiDownload,
  FiUser, FiMail, FiCalendar, FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';

const STATUTS = [
  { value: 'en_attente', label: 'En attente', color: 'amber', icon: FiClock },
  { value: 'en_cours', label: 'En cours', color: 'blue', icon: FiClock },
  { value: 'traitee', label: 'Traitée', color: 'green', icon: FiCheckCircle },
  { value: 'refusee', label: 'Refusée', color: 'red', icon: FiXCircle },
];

const TYPES_DEMANDE = [
  { value: 'attestation_inscription', label: 'Attestation d\'inscription' },
  { value: 'releve_notes', label: 'Relevé de notes' },
  { value: 'reclamation', label: 'Réclamation' },
  { value: 'autre', label: 'Autre' },
];

const GestionDemandesPage = () => {
  const { user } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('');
  const [filtreType, setFiltreType] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    statut: '',
    commentaireAgent: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Charger les demandes
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/demandes', { params: { limit: 500 } });
      setDemandes(res.data.demandes || []);
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur lors du chargement des demandes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filtrer les demandes
  const demandesFiltrees = demandes.filter(demande => {
    const matchSearch = !search || 
      demande.etudiant?.nom?.toLowerCase().includes(search.toLowerCase()) ||
      demande.etudiant?.prenom?.toLowerCase().includes(search.toLowerCase()) ||
      demande.etudiant?.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatut = !filtreStatut || demande.statut === filtreStatut;
    const matchType = !filtreType || demande.type === filtreType;
    return matchSearch && matchStatut && matchType;
  });

  // Ouvrir modal de traitement
  const openTraitementModal = (demande) => {
    setSelectedDemande(demande);
    setFormData({
      statut: demande.statut,
      commentaireAgent: demande.commentaireAgent || ''
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.statut) errors.statut = "Le statut est requis";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Sauvegarder le traitement
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      await api.patch(`/demandes/${selectedDemande._id}/statut`, {
        statut: formData.statut,
        commentaireAgent: formData.commentaireAgent
      });
      toast.success("Demande mise à jour avec succès");
      setModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la mise à jour");
    } finally {
      setSubmitting(false);
    }
  };

  // Télécharger la pièce jointe
  const handleDownload = (fichierJoint) => {
    if (fichierJoint) {
      window.open(`http://localhost:5000${fichierJoint}`, '_blank');
    }
  };

  // Obtenir la couleur du statut
  const getStatutBadge = (statut) => {
    switch (statut) {
      case 'en_attente': return <Badge type="statut" value="en_attente" />;
      case 'en_cours': return <Badge type="statut" value="en_cours" />;
      case 'traitee': return <Badge type="statut" value="traitee" />;
      case 'refusee': return <Badge type="statut" value="refusee" />;
      default: return <Badge type="statut" value="en_attente" />;
    }
  };

  // Obtenir le libellé du type
  const getTypeLabel = (type) => {
    const t = TYPES_DEMANDE.find(t => t.value === type);
    return t ? t.label : type;
  };

  // Formater la date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (loading) return <Spinner text="Chargement des demandes..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Demandes"
        subtitle="Traiter les demandes des étudiants (attestations, relevés, réclamations)"
        action={
          <Button variant="secondary" icon={FiRefreshCw} onClick={fetchData}>
            Actualiser
          </Button>
        }
      />

      {/* Filtres */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Rechercher un étudiant
            </label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nom, prénom ou email..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Statut
            </label>
            <Select
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
              options={[
                { value: '', label: 'Tous' },
                ...STATUTS
              ]}
              className="!bg-slate-50"
            />
          </div>
          
          <div className="w-56">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Type de demande
            </label>
            <Select
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value)}
              options={[
                { value: '', label: 'Tous' },
                ...TYPES_DEMANDE
              ]}
              className="!bg-slate-50"
            />
          </div>
          
          <Button 
            variant="secondary" 
            icon={FiRefreshCw} 
            onClick={fetchData}
            className="h-10"
          >
            Actualiser
          </Button>
        </div>
      </Card>

      {/* Liste des demandes */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Étudiant</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Type</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Description</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Statut</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Date</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {demandesFiltrees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    <FiFileText className="mx-auto mb-2" size={32} />
                    Aucune demande trouvée
                  </td>
                </tr>
              ) : (
                demandesFiltrees.map((demande) => (
                  <tr key={demande._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-semibold text-slate-800">
                          {demande.etudiant?.prenom} {demande.etudiant?.nom}
                        </p>
                        <p className="text-xs text-slate-400">{demande.etudiant?.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm">{getTypeLabel(demande.type)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-slate-600 line-clamp-2 max-w-xs">
                        {demande.description}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getStatutBadge(demande.statut)}
                    </td>
                    <td className="py-3 px-4 text-center text-sm">
                      {formatDate(demande.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openTraitementModal(demande)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Traiter la demande"
                        >
                          <FiEye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Résumé */}
        {demandesFiltrees.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
            <span>Total: {demandes.length} demandes</span>
            <span>Affichage de {demandesFiltrees.length} demandes</span>
          </div>
        )}
      </Card>

      {/* Modal de traitement */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Traitement de la demande"
        size="lg"
      >
        {selectedDemande && (
          <div className="space-y-6">
            {/* Informations étudiant */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <FiUser size={14} />
                  <span className="text-xs font-bold uppercase">Étudiant</span>
                </div>
                <p className="font-semibold">{selectedDemande.etudiant?.prenom} {selectedDemande.etudiant?.nom}</p>
                <p className="text-sm text-slate-500">{selectedDemande.etudiant?.email}</p>
              </div>
              
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <FiCalendar size={14} />
                  <span className="text-xs font-bold uppercase">Informations</span>
                </div>
                <p className="text-sm"><span className="font-semibold">Type:</span> {getTypeLabel(selectedDemande.type)}</p>
                <p className="text-sm"><span className="font-semibold">Date:</span> {formatDate(selectedDemande.createdAt)}</p>
              </div>
            </div>
            
            {/* Description */}
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-2 text-slate-500 mb-2">
                <FiMessageSquare size={14} />
                <span className="text-xs font-bold uppercase">Description de la demande</span>
              </div>
              <p className="text-slate-700 whitespace-pre-wrap">{selectedDemande.description}</p>
            </div>
            
            {/* Pièce jointe */}
            {selectedDemande.fichierJoint && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FiPaperclip size={14} className="text-blue-600" />
                    <span className="text-xs font-bold uppercase text-blue-600">Pièce jointe</span>
                  </div>
                  <button
                    onClick={() => handleDownload(selectedDemande.fichierJoint)}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                  >
                    <FiDownload size={14} /> Télécharger
                  </button>
                </div>
              </div>
            )}
            
            {/* Commentaire existant */}
            {selectedDemande.commentaireAgent && (
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 text-green-600 mb-2">
                  <FiCheckCircle size={14} />
                  <span className="text-xs font-bold uppercase">Réponse précédente</span>
                </div>
                <p className="text-slate-700">{selectedDemande.commentaireAgent}</p>
              </div>
            )}
            
            {/* Formulaire de traitement */}
            <form onSubmit={handleSubmit} className="space-y-5 pt-4 border-t border-slate-100">
              <Select
                label="Nouveau statut"
                required
                value={formData.statut}
                onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
                options={STATUTS}
                error={formErrors.statut}
              />
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Commentaire (optionnel)
                </label>
                <textarea
                  value={formData.commentaireAgent}
                  onChange={(e) => setFormData({ ...formData, commentaireAgent: e.target.value })}
                  placeholder="Ajoutez une réponse à l'étudiant..."
                  rows="4"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
                  Annuler
                </Button>
                <Button type="submit" loading={submitting} className="flex-1">
                  Enregistrer
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GestionDemandesPage;