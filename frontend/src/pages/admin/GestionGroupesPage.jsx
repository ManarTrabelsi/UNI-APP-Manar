import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, 
  FiUsers, FiEye, FiCalendar, FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';

const ANNEES_UNIVERSITAIRES = [
  { value: '2023-2024', label: '2023-2024' },
  { value: '2024-2025', label: '2024-2025' },
  { value: '2025-2026', label: '2025-2026' },
];

const GestionGroupesPage = () => {
  const { token } = useAuth();
  const [groupes, setGroupes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreNiveau, setFiltreNiveau] = useState('');
  const [filtreAnnee, setFiltreAnnee] = useState('2024-2025');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedGroupe, setSelectedGroupe] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    niveau: '',
    anneeUniversitaire: '2024-2025',
    capaciteMax: 40,
  });
  const [formErrors, setFormErrors] = useState({});
  
  // Modal pour voir les étudiants
  const [etudiantsModalOpen, setEtudiantsModalOpen] = useState(false);
  const [etudiants, setEtudiants] = useState([]);
  const [loadingEtudiants, setLoadingEtudiants] = useState(false);

  // Charger les données
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [groupesRes, niveauxRes] = await Promise.all([
        api.get('/groupes', { params: { anneeUniversitaire: filtreAnnee, actif: true, limit: 100 } }),
        api.get('/niveaux', { params: { actif: true, limit: 100 } })
      ]);
      setGroupes(groupesRes.data.groupes || []);
      setNiveaux(niveauxRes.data.niveaux || []);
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

  // Filtrer les groupes
  const groupesFiltres = groupes.filter(groupe => {
    const matchSearch = groupe.nom?.toLowerCase().includes(search.toLowerCase());
    const matchNiveau = !filtreNiveau || groupe.niveau?._id === filtreNiveau || groupe.niveau === filtreNiveau;
    return matchSearch && matchNiveau;
  });

  // Ouvrir modal de création
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedGroupe(null);
    setFormData({
      nom: '',
      niveau: '',
      anneeUniversitaire: filtreAnnee,
      capaciteMax: 40,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Ouvrir modal d'édition
  const openEditModal = (groupe) => {
    setModalMode('edit');
    setSelectedGroupe(groupe);
    setFormData({
      nom: groupe.nom || '',
      niveau: groupe.niveau?._id || groupe.niveau || '',
      anneeUniversitaire: groupe.anneeUniversitaire || filtreAnnee,
      capaciteMax: groupe.capaciteMax || 40,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Voir les étudiants du groupe
  const voirEtudiants = async (groupe) => {
    setEtudiantsModalOpen(true);
    setLoadingEtudiants(true);
    try {
      const res = await api.get(`/groupes/${groupe._id}/etudiants`);
      setEtudiants(res.data.etudiants || []);
    } catch (error) {
      console.error("Erreur chargement étudiants:", error);
      toast.error("Erreur lors du chargement des étudiants");
      setEtudiants([]);
    } finally {
      setLoadingEtudiants(false);
    }
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.nom.trim()) errors.nom = "Le nom du groupe est requis";
    if (!formData.niveau) errors.niveau = "Le niveau est requis";
    if (!formData.anneeUniversitaire) errors.anneeUniversitaire = "L'année universitaire est requise";
    if (formData.capaciteMax < 1 || formData.capaciteMax > 100) 
      errors.capaciteMax = "La capacité doit être entre 1 et 100";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Sauvegarder groupe
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const data = {
        nom: formData.nom,
        niveau: formData.niveau,
        anneeUniversitaire: formData.anneeUniversitaire,
        capaciteMax: parseInt(formData.capaciteMax),
      };
      
      if (modalMode === 'create') {
        await api.post('/groupes', data);
        toast.success("Groupe créé avec succès");
      } else {
        await api.put(`/groupes/${selectedGroupe._id}`, data);
        toast.success("Groupe modifié avec succès");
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

  // Supprimer groupe
  const handleDelete = async (groupe) => {
    if (!window.confirm(`Supprimer le groupe "${groupe.nom}" ?\nCette action supprimera aussi les inscriptions associées.`)) return;
    
    try {
      await api.delete(`/groupes/${groupe._id}`);
      toast.success("Groupe supprimé avec succès");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Obtenir le nom du niveau
  const getNiveauNom = (niveau) => {
    if (!niveau) return '—';
    if (typeof niveau === 'object') return `${niveau.nom} (${niveau.cycle})`;
    const niveauObj = niveaux.find(n => n._id === niveau);
    return niveauObj ? `${niveauObj.nom} (${niveauObj.cycle})` : niveau;
  };

  // Calcul du taux d'occupation
  const getTauxOccupation = (effectif, capacite) => {
    if (!capacite) return 0;
    return Math.round((effectif / capacite) * 100);
  };

  // Couleur du taux d'occupation
  const getOccupationColor = (taux) => {
    if (taux >= 90) return 'text-red-600 bg-red-50';
    if (taux >= 75) return 'text-orange-600 bg-orange-50';
    if (taux >= 50) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  if (loading) return <Spinner text="Chargement des groupes..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Groupes Pédagogiques"
        subtitle="Créer, modifier et supprimer les groupes par niveau et année universitaire"
        action={
          <Button variant="primary" icon={FiPlus} onClick={openCreateModal}>
            Nouveau groupe
          </Button>
        }
      />

      {/* Filtres */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Rechercher
            </label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nom du groupe..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          
          <div className="w-64">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Niveau
            </label>
            <Select
              value={filtreNiveau}
              onChange={(e) => setFiltreNiveau(e.target.value)}
              options={[
                { value: '', label: 'Tous' },
                ...niveaux.map(n => ({ value: n._id, label: `${n.nom} (${n.cycle})` }))
              ]}
              className="!bg-slate-50"
            />
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Année universitaire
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

      {/* Liste des groupes */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Nom</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Niveau</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Capacité</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Effectif</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Occupation</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Année</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {groupesFiltres.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    <FiUsers className="mx-auto mb-2" size={32} />
                    Aucun groupe trouvé
                  </td>
                </tr>
              ) : (
                groupesFiltres.map((groupe) => {
                  const tauxOccupation = getTauxOccupation(groupe.effectifActuel || 0, groupe.capaciteMax);
                  const occupationColor = getOccupationColor(tauxOccupation);
                  return (
                    <tr key={groupe._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {groupe.nom}
                      </td>
                      <td className="py-3 px-4 text-sm">{getNiveauNom(groupe.niveau)}</td>
                      <td className="py-3 px-4 text-center">{groupe.capaciteMax}</td>
                      <td className="py-3 px-4 text-center font-semibold">{groupe.effectifActuel || 0}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${occupationColor}`}>
                          {tauxOccupation}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-sm">{groupe.anneeUniversitaire}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => voirEtudiants(groupe)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Voir les étudiants"
                          >
                            <FiEye size={16} />
                          </button>
                          <button
                            onClick={() => openEditModal(groupe)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(groupe)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <FiTrash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Résumé */}
        {groupesFiltres.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
            <span>Total: {groupesFiltres.length} groupes</span>
            <span>Affichage de {groupesFiltres.length} sur {groupes.length} groupes</span>
          </div>
        )}
      </Card>

      {/* Modal de création/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'create' ? "Créer un groupe" : "Modifier le groupe"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Nom du groupe"
            required
            placeholder="Ex: Groupe A, Groupe 1, TD2..."
            value={formData.nom}
            onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            error={formErrors.nom}
          />
          
          <Select
            label="Niveau"
            required
            value={formData.niveau}
            onChange={(e) => setFormData({ ...formData, niveau: e.target.value })}
            options={[
              { value: '', label: 'Sélectionner un niveau' },
              ...niveaux.map(n => ({ value: n._id, label: `${n.nom} (${n.cycle})` }))
            ]}
            error={formErrors.niveau}
          />
          
          <Select
            label="Année universitaire"
            required
            value={formData.anneeUniversitaire}
            onChange={(e) => setFormData({ ...formData, anneeUniversitaire: e.target.value })}
            options={ANNEES_UNIVERSITAIRES}
            error={formErrors.anneeUniversitaire}
          />
          
          <Input
            label="Capacité maximale"
            type="number"
            required
            min="1"
            max="100"
            placeholder="40"
            value={formData.capaciteMax}
            onChange={(e) => setFormData({ ...formData, capaciteMax: e.target.value })}
            error={formErrors.capaciteMax}
          />
          
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1">ℹ️ Information</p>
            <p className="text-xs text-slate-600">
              La capacité maximale détermine le nombre d'étudiants pouvant être inscrits dans ce groupe.
              L'effectif actuel sera mis à jour automatiquement lors des inscriptions.
            </p>
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)} className="flex-1">
              Annuler
            </Button>
            <Button type="submit" loading={submitting} className="flex-1">
              {modalMode === 'create' ? 'Créer' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal pour voir les étudiants */}
      <Modal
        isOpen={etudiantsModalOpen}
        onClose={() => setEtudiantsModalOpen(false)}
        title="Liste des étudiants du groupe"
        size="lg"
      >
        {loadingEtudiants ? (
          <div className="py-8 text-center">
            <Spinner size="sm" text="Chargement..." />
          </div>
        ) : etudiants.length === 0 ? (
          <div className="py-8 text-center text-slate-400">
            <FiUsers className="mx-auto mb-2" size={32} />
            Aucun étudiant dans ce groupe
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2 text-xs font-bold text-slate-400">Nom complet</th>
                  <th className="text-left py-2 text-xs font-bold text-slate-400">Email</th>
                  <th className="text-center py-2 text-xs font-bold text-slate-400">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {etudiants.map((etudiant, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-2">{etudiant.prenom} {etudiant.nom}</td>
                    <td className="py-2 text-sm text-slate-500">{etudiant.email}</td>
                    <td className="py-2 text-center">
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                        Inscrit
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GestionGroupesPage;