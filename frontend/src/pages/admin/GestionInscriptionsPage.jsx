import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, 
  FiUsers, FiCalendar, FiCheckCircle, FiXCircle,
  FiUserPlus, FiAlertCircle, FiEye, FiClock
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

const STATUTS = [
  { value: 'active', label: 'Actif', color: 'green' },
  { value: 'suspendue', label: 'Suspendu', color: 'orange' },
  { value: 'terminee', label: 'Terminé', color: 'blue' },
  { value: 'reinscrite', label: 'Réinscrit', color: 'purple' },
];

const ANNEES_UNIVERSITAIRES = [
  { value: '2023-2024', label: '2023-2024' },
  { value: '2024-2025', label: '2024-2025' },
  { value: '2025-2026', label: '2025-2026' },
];

const GestionInscriptionsPage = () => {
  const { user } = useAuth();
  const [inscriptions, setInscriptions] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreGroupe, setFiltreGroupe] = useState('');
  const [filtreAnnee, setFiltreAnnee] = useState('2024-2025');
  const [filtreStatut, setFiltreStatut] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedInscription, setSelectedInscription] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    etudiant: '',
    groupe: '',
    anneeUniversitaire: '2024-2025',
    statut: 'active'
  });
  const [formErrors, setFormErrors] = useState({});

  // Charger les données
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [inscriptionsRes, groupesRes, etudiantsRes] = await Promise.all([
        api.get('/inscriptions', { params: { anneeUniversitaire: filtreAnnee, limit: 500 } }),
        api.get('/groupes', { params: { actif: true, limit: 100 } }),
        api.get('/users', { params: { role: 'etudiant', limit: 500 } })  // ← MODIFICATION ICI : /users au lieu de /admin/users
      ]);
      setInscriptions(inscriptionsRes.data.inscriptions || []);
      setGroupes(groupesRes.data.groupes || []);
      setEtudiants(etudiantsRes.data.users || []);
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  }, [filtreAnnee]);

  useEffect(() => {
    fetchData();
  }, [fetchData, filtreAnnee]);

  // Filtrer les inscriptions
  const inscriptionsFiltrees = inscriptions.filter(ins => {
    const matchSearch = !search || 
      ins.etudiant?.prenom?.toLowerCase().includes(search.toLowerCase()) ||
      ins.etudiant?.nom?.toLowerCase().includes(search.toLowerCase()) ||
      ins.etudiant?.email?.toLowerCase().includes(search.toLowerCase());
    const matchGroupe = !filtreGroupe || ins.groupe?._id === filtreGroupe || ins.groupe === filtreGroupe;
    const matchStatut = !filtreStatut || ins.statut === filtreStatut;
    return matchSearch && matchGroupe && matchStatut;
  });

  // Ouvrir modal de création
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedInscription(null);
    setFormData({
      etudiant: '',
      groupe: '',
      anneeUniversitaire: filtreAnnee,
      statut: 'active'
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Ouvrir modal d'édition
  const openEditModal = (inscription) => {
    setModalMode('edit');
    setSelectedInscription(inscription);
    setFormData({
      etudiant: inscription.etudiant?._id || inscription.etudiant || '',
      groupe: inscription.groupe?._id || inscription.groupe || '',
      anneeUniversitaire: inscription.anneeUniversitaire || filtreAnnee,
      statut: inscription.statut || 'active'
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.etudiant) errors.etudiant = "L'étudiant est requis";
    if (!formData.groupe) errors.groupe = "Le groupe est requis";
    if (!formData.anneeUniversitaire) errors.anneeUniversitaire = "L'année universitaire est requise";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Sauvegarder inscription
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const data = {
        etudiant: formData.etudiant,
        groupe: formData.groupe,
        anneeUniversitaire: formData.anneeUniversitaire,
        statut: formData.statut
      };
      
      if (modalMode === 'create') {
        await api.post('/inscriptions', data);
        toast.success("Inscription créée avec succès");
      } else {
        await api.patch(`/inscriptions/${selectedInscription._id}/statut`, { statut: formData.statut });
        toast.success("Statut modifié avec succès");
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la sauvegarde");
    } finally {
      setSubmitting(false);
    }
  };

  // Supprimer inscription
  const handleDelete = async (inscription) => {
    if (!window.confirm(`Annuler l'inscription de ${inscription.etudiant?.prenom} ${inscription.etudiant?.nom} ?`)) return;
    
    try {
      await api.delete(`/inscriptions/${inscription._id}`);
      toast.success("Inscription annulée avec succès");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Obtenir la couleur du statut
  const getStatutColor = (statut) => {
    switch (statut) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'suspendue': return 'bg-orange-100 text-orange-700';
      case 'terminee': return 'bg-blue-100 text-blue-700';
      case 'reinscrite': return 'bg-purple-100 text-purple-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  // Obtenir le libellé du statut
  const getStatutLabel = (statut) => {
    const s = STATUTS.find(s => s.value === statut);
    return s ? s.label : statut;
  };

  if (loading) return <Spinner text="Chargement des inscriptions..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Inscriptions"
        subtitle="Gérer les inscriptions des étudiants par groupe et année universitaire"
        action={
          <Button variant="primary" icon={FiPlus} onClick={openCreateModal}>
            Nouvelle inscription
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
          
          <div className="w-64">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Groupe
            </label>
            <Select
              value={filtreGroupe}
              onChange={(e) => setFiltreGroupe(e.target.value)}
              options={[
                { value: '', label: 'Tous' },
                ...groupes.map(g => ({ value: g._id, label: `${g.nom} (${g.niveau?.nom || 'N/A'})` }))
              ]}
              className="!bg-slate-50"
            />
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Statut
            </label>
            <Select
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
              options={[{ value: '', label: 'Tous' }, ...STATUTS]}
              className="!bg-slate-50"
            />
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Année
            </label>
            <Select
              value={filtreAnnee}
              onChange={(e) => setFiltreAnnee(e.target.value)}
              options={ANNEES_UNIVERSITAIRES}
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

      {/* Liste des inscriptions */}
     {/* Liste des inscriptions */}
<Card>
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr className="border-b border-slate-100 bg-slate-50">
          <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Étudiant</th>
          <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Groupe</th>
          <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Niveau</th>
          <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Année</th>
          <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Statut</th>
          <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Date</th>
          <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-50">
        {inscriptionsFiltrees.length === 0 ? (
          <tr>
            <td colSpan="7" className="text-center py-12 text-slate-400">
              <FiUsers className="mx-auto mb-2" size={32} />
              Aucune inscription trouvée
            </td>
          </tr>
        ) : (
          inscriptionsFiltrees.map((inscription) => (
            <tr key={inscription._id} className="hover:bg-slate-50/50 transition-colors">
              <td className="py-3 px-4">
                <div>
                  <p className="font-semibold text-slate-800">
                    {inscription.etudiant?.prenom} {inscription.etudiant?.nom}
                  </p>
                  <p className="text-xs text-slate-400">{inscription.etudiant?.email}</p>
                </div>
              </td>
              <td className="py-3 px-4 font-medium">{inscription.groupe?.nom || '—'}</td>
              <td className="py-3 px-4 text-sm">{inscription.groupe?.niveau?.nom || '—'}</td>
              <td className="py-3 px-4 text-center">{inscription.anneeUniversitaire}</td>
              <td className="py-3 px-4 text-center">
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatutColor(inscription.statut)}`}>
                  {getStatutLabel(inscription.statut)}
                </span>
              </td>
              <td className="py-3 px-4 text-center text-sm">
                {new Date(inscription.createdAt).toLocaleDateString('fr-FR')}
              </td>
              <td className="py-3 px-4 text-center">
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => openEditModal(inscription)}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Modifier le statut"
                  >
                    <FiEdit2 size={16} />
                  </button>
                  {inscription.statut === 'active' && (
                    <button
                      onClick={() => handleDelete(inscription)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Annuler l'inscription"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
  
  {/* Résumé */}
  {inscriptionsFiltrees.length > 0 && (
    <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
      <span>Total: {inscriptionsFiltrees.length} inscriptions</span>
      <span>Affichage de {inscriptionsFiltrees.length} sur {inscriptions.length}</span>
    </div>
  )}
</Card>
      {/* Modal de création/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'create' ? "Nouvelle inscription" : "Modifier le statut"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {modalMode === 'create' && (
            <>
              <Select
                label="Étudiant"
                required
                value={formData.etudiant}
                onChange={(e) => setFormData({ ...formData, etudiant: e.target.value })}
                options={[
                  { value: '', label: 'Sélectionner un étudiant' },
                  ...etudiants.map(e => ({ 
                    value: e._id, 
                    label: `${e.prenom} ${e.nom} (${e.email})` 
                  }))
                ]}
                error={formErrors.etudiant}
              />
              
              <Select
                label="Groupe"
                required
                value={formData.groupe}
                onChange={(e) => setFormData({ ...formData, groupe: e.target.value })}
                options={[
                  { value: '', label: 'Sélectionner un groupe' },
                  ...groupes.map(g => ({ 
                    value: g._id, 
                    label: `${g.nom} (${g.niveau?.nom || 'N/A'}) - ${g.effectifActuel}/${g.capaciteMax} places` 
                  }))
                ]}
                error={formErrors.groupe}
              />
              
              <Select
                label="Année universitaire"
                required
                value={formData.anneeUniversitaire}
                onChange={(e) => setFormData({ ...formData, anneeUniversitaire: e.target.value })}
                options={ANNEES_UNIVERSITAIRES}
                error={formErrors.anneeUniversitaire}
              />
            </>
          )}

          {modalMode === 'edit' && (
            <>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs font-semibold text-slate-700">Étudiant</p>
                <p className="text-sm">{selectedInscription?.etudiant?.prenom} {selectedInscription?.etudiant?.nom}</p>
                <p className="text-xs text-slate-500">{selectedInscription?.etudiant?.email}</p>
              </div>
              
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs font-semibold text-slate-700">Groupe</p>
                <p className="text-sm">{selectedInscription?.groupe?.nom}</p>
              </div>
              
              <Select
                label="Statut"
                required
                value={formData.statut}
                onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
                options={STATUTS}
                error={formErrors.statut}
              />
            </>
          )}
          
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              Annuler
            </Button>
            <Button type="submit" loading={submitting} className="flex-1">
              {modalMode === 'create' ? 'Inscrire' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default GestionInscriptionsPage;