import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, 
  FiBookOpen, FiX, FiCheck, FiAlertCircle, FiFilter,
  FiClock, FiCpu, FiGrid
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
import Textarea from '../../components/ui/Textarea';

const REGIMES = [
  { value: 'RM', label: 'RM - Régime Mixte (DS + Examen)', description: '(3×DS + 7×Examen)/10' },
  { value: 'CC', label: 'CC - Contrôle Continu', description: 'Moyenne pondérée des DS/TP' },
  { value: 'SOUT', label: 'SOUT - Soutenance', description: 'Note de soutenance uniquement' },
];

const TYPES_ECUE = [
  { value: 'UE', label: 'Unité d\'Enseignement' },
  { value: 'ECUE', label: 'Élément Constitutif d\'UE' },
];

const GestionECUEPage = () => {
  const { token } = useAuth();
  const [ecues, setEcues] = useState([]);
  const [ues, setUes] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreUE, setFiltreUE] = useState('');
  const [filtreRegime, setFiltreRegime] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedECUE, setSelectedECUE] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    codeECUE: '',
    nom: '',
    ue: '',
    coefficient: '',
    regime: 'RM',
    formuleCalcul: '',
    cmHeures: '',
    tdHeures: '',
    tpHeures: '',
    type: 'ECUE'
  });
  const [formErrors, setFormErrors] = useState({});

  // Charger les données
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ecuesRes, uesRes, groupesRes] = await Promise.all([
        api.get('/ecues', { params: { limit: 200 } }),
        api.get('/ues', { params: { actif: true, limit: 100 } }),
        api.get('/groupes', { params: { actif: true, limit: 50 } })
      ]);
      setEcues(ecuesRes.data.ecues || []);
      setUes(uesRes.data.ues || []);
      setGroupes(groupesRes.data.groupes || []);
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

  // Filtrer les ECUE
  const ecuesFiltrees = ecues.filter(ecue => {
    const matchSearch = ecue.codeECUE?.toLowerCase().includes(search.toLowerCase()) ||
                        ecue.nom?.toLowerCase().includes(search.toLowerCase());
    const matchUE = !filtreUE || ecue.ue?._id === filtreUE || ecue.ue === filtreUE;
    const matchRegime = !filtreRegime || ecue.regime === filtreRegime;
    return matchSearch && matchUE && matchRegime;
  });

  // Ouvrir modal de création
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedECUE(null);
    setFormData({
      codeECUE: '',
      nom: '',
      ue: '',
      coefficient: '',
      regime: 'RM',
      formuleCalcul: '',
      cmHeures: '',
      tdHeures: '',
      tpHeures: '',
      type: 'ECUE'
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Ouvrir modal d'édition
  const openEditModal = (ecue) => {
    setModalMode('edit');
    setSelectedECUE(ecue);
    setFormData({
      codeECUE: ecue.codeECUE || '',
      nom: ecue.nom || '',
      ue: ecue.ue?._id || ecue.ue || '',
      coefficient: ecue.coefficient?.toString() || '',
      regime: ecue.regime || 'RM',
      formuleCalcul: ecue.formuleCalcul || '',
      cmHeures: ecue.cmHeures?.toString() || '',
      tdHeures: ecue.tdHeures?.toString() || '',
      tpHeures: ecue.tpHeures?.toString() || '',
      type: ecue.type || 'ECUE'
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.codeECUE.trim()) errors.codeECUE = "Le code ECUE est requis";
    if (!formData.nom.trim()) errors.nom = "Le nom est requis";
    if (!formData.ue) errors.ue = "L'UE parente est requise";
    if (!formData.coefficient) errors.coefficient = "Le coefficient est requis";
    if (parseFloat(formData.coefficient) < 0.5) 
      errors.coefficient = "Le coefficient doit être au moins 0.5";
    if (!formData.regime) errors.regime = "Le régime est requis";
    
    // Validation des heures (optionnelles mais doivent être des nombres valides)
    if (formData.cmHeures && isNaN(parseFloat(formData.cmHeures))) 
      errors.cmHeures = "Valeur invalide";
    if (formData.tdHeures && isNaN(parseFloat(formData.tdHeures))) 
      errors.tdHeures = "Valeur invalide";
    if (formData.tpHeures && isNaN(parseFloat(formData.tpHeures))) 
      errors.tpHeures = "Valeur invalide";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Générer la formule de calcul automatiquement selon le régime
  const genererFormule = (regime) => {
    switch (regime) {
      case 'RM':
        return '(3×DS + 7×Examen)/10';
      case 'CC':
        return 'Moyenne pondérée des évaluations';
      case 'SOUT':
        return 'Note de soutenance';
      default:
        return '';
    }
  };

  // Sauvegarder ECUE
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const data = {
        codeECUE: formData.codeECUE.toUpperCase(),
        nom: formData.nom,
        ue: formData.ue,
        coefficient: parseFloat(formData.coefficient),
        regime: formData.regime,
        formuleCalcul: formData.formuleCalcul || genererFormule(formData.regime),
        cmHeures: formData.cmHeures ? parseFloat(formData.cmHeures) : 0,
        tdHeures: formData.tdHeures ? parseFloat(formData.tdHeures) : 0,
        tpHeures: formData.tpHeures ? parseFloat(formData.tpHeures) : 0,
        type: formData.type
      };
      
      if (modalMode === 'create') {
        await api.post('/ecues', data);
        toast.success("ECUE créé avec succès");
      } else {
        await api.put(`/ecues/${selectedECUE._id}`, data);
        toast.success("ECUE modifié avec succès");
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

  // Supprimer ECUE
  const handleDelete = async (ecue) => {
    if (!window.confirm(`Supprimer l'ECUE "${ecue.codeECUE} - ${ecue.nom}" ?\nCette action supprimera aussi les évaluations et notes associées.`)) return;
    
    try {
      await api.delete(`/ecues/${ecue._id}`);
      toast.success("ECUE supprimé avec succès");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Obtenir le nom de l'UE parente
  const getUENom = (ue) => {
    if (!ue) return '—';
    if (typeof ue === 'object') return `${ue.codeUE} - ${ue.nom}`;
    const ueObj = ues.find(u => u._id === ue);
    return ueObj ? `${ueObj.codeUE} - ${ueObj.nom}` : ue;
  };

  // Obtenir la classe CSS pour le badge de régime
  const getRegimeBadgeClass = (regime) => {
    switch (regime) {
      case 'RM': return 'bg-purple-100 text-purple-700';
      case 'CC': return 'bg-blue-100 text-blue-700';
      case 'SOUT': return 'bg-green-100 text-green-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  if (loading) return <Spinner text="Chargement des ECUE..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Éléments Constitutifs (ECUE)"
        subtitle="Créer, modifier et supprimer les matières (ECUE) associées aux UE"
        action={
          <Button variant="primary" icon={FiPlus} onClick={openCreateModal}>
            Nouvel ECUE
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
          
          <div className="w-64">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              UE parente
            </label>
            <Select
              value={filtreUE}
              onChange={(e) => setFiltreUE(e.target.value)}
              options={[
                { value: '', label: 'Toutes' },
                ...ues.map(u => ({ value: u._id, label: `${u.codeUE} - ${u.nom}` }))
              ]}
              className="!bg-slate-50"
            />
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Régime
            </label>
            <Select
              value={filtreRegime}
              onChange={(e) => setFiltreRegime(e.target.value)}
              options={[{ value: '', label: 'Tous' }, ...REGIMES]}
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

      {/* Liste des ECUE */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Code ECUE</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Nom</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">UE parente</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Coeff</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Régime</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">CM/TD/TP</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {ecuesFiltrees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-400">
                    <FiBookOpen className="mx-auto mb-2" size={32} />
                    Aucun ECUE trouvé
                  </td>
                </tr>
              ) : (
                ecuesFiltrees.map((ecue) => (
                  <tr key={ecue._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-sm font-bold text-blue-600">
                      {ecue.codeECUE}
                    </td>
                    <td className="py-3 px-4 font-medium">{ecue.nom}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {getUENom(ecue.ue)}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">{ecue.coefficient}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getRegimeBadgeClass(ecue.regime)}`}>
                        {ecue.regime}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center text-xs text-slate-500">
                      {ecue.cmHeures || 0}h / {ecue.tdHeures || 0}h / {ecue.tpHeures || 0}h
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(ecue)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(ecue)}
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
        
        {/* Résumé */}
        {ecuesFiltrees.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
            <span>Total: {ecuesFiltrees.length} ECUE</span>
            <span>Affichage de {ecuesFiltrees.length} sur {ecues.length} ECUE</span>
          </div>
        )}
      </Card>

      {/* Modal de création/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'create' ? "Créer un ECUE" : "Modifier l'ECUE"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Code ECUE"
              required
              placeholder="Ex: CP1-ANAL1"
              value={formData.codeECUE}
              onChange={(e) => setFormData({ ...formData, codeECUE: e.target.value.toUpperCase() })}
              error={formErrors.codeECUE}
            />
            
            <Input
              label="Nom de l'ECUE"
              required
              placeholder="Ex: Analyse 1"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              error={formErrors.nom}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="UE parente"
              required
              value={formData.ue}
              onChange={(e) => setFormData({ ...formData, ue: e.target.value })}
              options={[
                { value: '', label: 'Sélectionner une UE' },
                ...ues.map(u => ({ value: u._id, label: `${u.codeUE} - ${u.nom} (${u.semestre})` }))
              ]}
              error={formErrors.ue}
            />
            
            <Input
              label="Coefficient"
              type="number"
              required
              step="0.5"
              min="0.5"
              placeholder="Ex: 1.5"
              value={formData.coefficient}
              onChange={(e) => setFormData({ ...formData, coefficient: e.target.value })}
              error={formErrors.coefficient}
            />
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="CM (heures/semaine)"
              type="number"
              step="0.25"
              min="0"
              placeholder="0"
              value={formData.cmHeures}
              onChange={(e) => setFormData({ ...formData, cmHeures: e.target.value })}
              error={formErrors.cmHeures}
            />
            <Input
              label="TD (heures/semaine)"
              type="number"
              step="0.25"
              min="0"
              placeholder="0"
              value={formData.tdHeures}
              onChange={(e) => setFormData({ ...formData, tdHeures: e.target.value })}
              error={formErrors.tdHeures}
            />
            <Input
              label="TP (heures/semaine)"
              type="number"
              step="0.25"
              min="0"
              placeholder="0"
              value={formData.tpHeures}
              onChange={(e) => setFormData({ ...formData, tpHeures: e.target.value })}
              error={formErrors.tpHeures}
            />
          </div>
          
          <Select
            label="Régime d'évaluation"
            required
            value={formData.regime}
            onChange={(e) => {
              const nouveauRegime = e.target.value;
              setFormData({ 
                ...formData, 
                regime: nouveauRegime,
                formuleCalcul: genererFormule(nouveauRegime)
              });
            }}
            options={REGIMES}
            error={formErrors.regime}
          />
          
          <Textarea
            label="Formule de calcul (optionnel)"
            placeholder="Ex: (3*DS + 7*EXAMEN)/10"
            value={formData.formuleCalcul}
            onChange={(e) => setFormData({ ...formData, formuleCalcul: e.target.value })}
            rows={2}
          />
          
          <div className="bg-slate-50 p-3 rounded-lg">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">📌 Information</p>
            <p className="text-xs text-slate-600">
              Le régime <strong>{formData.regime}</strong> utilise la formule : <code className="bg-white px-1 py-0.5 rounded">{formData.formuleCalcul || genererFormule(formData.regime)}</code>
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
    </div>
  );
};

export default GestionECUEPage;