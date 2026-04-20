import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, 
  FiBookOpen, FiX, FiCheck, FiAlertCircle, FiFilter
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

const SEMESTRES = [
  { value: 'S1', label: 'Semestre 1' },
  { value: 'S2', label: 'Semestre 2' },
  { value: 'S3', label: 'Semestre 3' },
  { value: 'S4', label: 'Semestre 4' },
  { value: 'S5', label: 'Semestre 5' },
  { value: 'S6', label: 'Semestre 6' },
  { value: 'S7', label: 'Semestre 7' },
  { value: 'S8', label: 'Semestre 8' },
  { value: 'S9', label: 'Semestre 9' },
  { value: 'S10', label: 'Semestre 10' },
];

const GestionUEPage = () => {
  const { token } = useAuth();
  const [ues, setUes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreSemestre, setFiltreSemestre] = useState('');
  const [filtreNiveau, setFiltreNiveau] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [selectedUE, setSelectedUE] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    codeUE: '',
    nom: '',
    credits: '',
    coefficient: '',
    semestre: 'S1',
    niveau: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Charger les données
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [uesRes, niveauxRes] = await Promise.all([
        api.get('/ues', { params: { limit: 100 } }),
        api.get('/niveaux', { params: { actif: true, limit: 100 } })
      ]);
      setUes(uesRes.data.ues || []);
      setNiveaux(niveauxRes.data.niveaux || []);
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filtrer les UE
  const uesFiltrees = ues.filter(ue => {
    const matchSearch = ue.codeUE?.toLowerCase().includes(search.toLowerCase()) ||
                        ue.nom?.toLowerCase().includes(search.toLowerCase());
    const matchSemestre = !filtreSemestre || ue.semestre === filtreSemestre;
    const matchNiveau = !filtreNiveau || ue.niveau?._id === filtreNiveau || ue.niveau === filtreNiveau;
    return matchSearch && matchSemestre && matchNiveau;
  });

  // Ouvrir modal de création
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedUE(null);
    setFormData({
      codeUE: '',
      nom: '',
      credits: '',
      coefficient: '',
      semestre: 'S1',
      niveau: ''
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Ouvrir modal d'édition
  const openEditModal = (ue) => {
    setModalMode('edit');
    setSelectedUE(ue);
    setFormData({
      codeUE: ue.codeUE || '',
      nom: ue.nom || '',
      credits: ue.credits?.toString() || '',
      coefficient: ue.coefficient?.toString() || '',
      semestre: ue.semestre || 'S1',
      niveau: ue.niveau?._id || ue.niveau || ''
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.codeUE.trim()) errors.codeUE = "Le code UE est requis";
    if (!formData.nom.trim()) errors.nom = "Le nom est requis";
    if (!formData.credits) errors.credits = "Les crédits sont requis";
    if (parseFloat(formData.credits) < 1 || parseFloat(formData.credits) > 30) 
      errors.credits = "Les crédits doivent être entre 1 et 30";
    if (!formData.coefficient) errors.coefficient = "Le coefficient est requis";
    if (parseFloat(formData.coefficient) < 0.5) 
      errors.coefficient = "Le coefficient doit être au moins 0.5";
    if (!formData.niveau) errors.niveau = "Le niveau est requis";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Sauvegarder UE (création ou modification)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const data = {
        codeUE: formData.codeUE.toUpperCase(),
        nom: formData.nom,
        credits: parseFloat(formData.credits),
        coefficient: parseFloat(formData.coefficient),
        semestre: formData.semestre,
        niveau: formData.niveau
      };
      
      if (modalMode === 'create') {
        await api.post('/ues', data);
        toast.success("UE créée avec succès");
      } else {
        await api.put(`/ues/${selectedUE._id}`, data);
        toast.success("UE modifiée avec succès");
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

  // Supprimer UE
  const handleDelete = async (ue) => {
    if (!window.confirm(`Supprimer l'UE "${ue.codeUE} - ${ue.nom}" ?\nCette action est irréversible.`)) return;
    
    try {
      await api.delete(`/ues/${ue._id}`);
      toast.success("UE supprimée avec succès");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Formatter le nom du niveau
  const getNiveauNom = (niveau) => {
    if (!niveau) return '—';
    if (typeof niveau === 'object') return `${niveau.nom} (${niveau.cycle})`;
    const niveauObj = niveaux.find(n => n._id === niveau);
    return niveauObj ? `${niveauObj.nom} (${niveauObj.cycle})` : niveau;
  };

  if (loading) return <Spinner text="Chargement des UE..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Unités d'Enseignement (UE)"
        subtitle="Créer, modifier et supprimer les UE par niveau et semestre"
        action={
          <Button variant="primary" icon={FiPlus} onClick={openCreateModal}>
            Nouvelle UE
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
                placeholder="Code ou nom..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Semestre
            </label>
            <Select
              value={filtreSemestre}
              onChange={(e) => setFiltreSemestre(e.target.value)}
              options={[{ value: '', label: 'Tous' }, ...SEMESTRES]}
              className="!bg-slate-50"
            />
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

      {/* Liste des UE */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Code UE</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Nom</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Crédits</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Coefficient</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Semestre</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Niveau</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {uesFiltrees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    <FiBookOpen className="mx-auto mb-2" size={32} />
                    Aucune UE trouvée
                  </td>
                </tr>
              ) : (
                uesFiltrees.map((ue) => (
                  <tr key={ue._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-sm font-bold text-blue-600">
                      {ue.codeUE}
                    </td>
                    <td className="py-3 px-4 font-medium">{ue.nom}</td>
                    <td className="py-3 px-4 text-center font-semibold">{ue.credits}</td>
                    <td className="py-3 px-4 text-center">{ue.coefficient}</td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs font-bold">
                        {ue.semestre}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{getNiveauNom(ue.niveau)}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(ue)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(ue)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
           </table>
        </div>
      </Card>

      {/* Modal de création/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'create' ? "Créer une UE" : "Modifier l'UE"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Code UE"
            required
            placeholder="Ex: CP1-MATH1"
            value={formData.codeUE}
            onChange={(e) => setFormData({ ...formData, codeUE: e.target.value.toUpperCase() })}
            error={formErrors.codeUE}
          />
          
          <Input
            label="Nom de l'UE"
            required
            placeholder="Ex: Mathématiques 1"
            value={formData.nom}
            onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            error={formErrors.nom}
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Crédits ECTS"
              type="number"
              required
              step="1"
              min="1"
              max="30"
              placeholder="1-30"
              value={formData.credits}
              onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
              error={formErrors.credits}
            />
            
            <Input
              label="Coefficient"
              type="number"
              required
              step="0.5"
              min="0.5"
              placeholder="0.5+"
              value={formData.coefficient}
              onChange={(e) => setFormData({ ...formData, coefficient: e.target.value })}
              error={formErrors.coefficient}
            />
          </div>
          
          <Select
            label="Semestre"
            required
            value={formData.semestre}
            onChange={(e) => setFormData({ ...formData, semestre: e.target.value })}
            options={SEMESTRES}
            error={formErrors.semestre}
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
    </div>
  );
};

export default GestionUEPage;