import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, 
  FiGrid, FiBookOpen, FiCalendar, FiAward, FiAlertCircle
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

const CYCLES = [
  { value: 'preparatoire', label: 'Préparatoire' },
  { value: 'ingenieur', label: 'Ingénieur' },
  { value: 'licence', label: 'Licence' },
  { value: 'master', label: 'Master' },
];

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

const GestionNiveauxPage = () => {
  const { user } = useAuth();
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreCycle, setFiltreCycle] = useState('');
  const [filtreFiliere, setFiltreFiliere] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedNiveau, setSelectedNiveau] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    cycle: '',
    filiere: '',
    semestreDebut: 'S1',
    semestreFin: 'S2',
    creditTotal: 60,
    seuilValidation: 10,
    actif: true
  });
  const [formErrors, setFormErrors] = useState({});

  // Charger les données
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [niveauxRes, filieresRes] = await Promise.all([
        api.get('/niveaux', { params: { limit: 100 } }),
        api.get('/filieres', { params: { actif: true, limit: 100 } })
      ]);
      setNiveaux(niveauxRes.data.niveaux || []);
      setFilieres(filieresRes.data.filieres || []);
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

  // Filtrer les niveaux
  const niveauxFiltres = niveaux.filter(niveau => {
    const matchSearch = !search || 
      niveau.nom?.toLowerCase().includes(search.toLowerCase());
    const matchCycle = !filtreCycle || niveau.cycle === filtreCycle;
    const matchFiliere = !filtreFiliere || niveau.filiere?._id === filtreFiliere || niveau.filiere === filtreFiliere;
    return matchSearch && matchCycle && matchFiliere;
  });

  // Ouvrir modal de création
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedNiveau(null);
    setFormData({
      nom: '',
      cycle: '',
      filiere: '',
      semestreDebut: 'S1',
      semestreFin: 'S2',
      creditTotal: 60,
      seuilValidation: 10,
      actif: true
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Ouvrir modal d'édition
  const openEditModal = (niveau) => {
    setModalMode('edit');
    setSelectedNiveau(niveau);
    setFormData({
      nom: niveau.nom || '',
      cycle: niveau.cycle || '',
      filiere: niveau.filiere?._id || niveau.filiere || '',
      semestreDebut: niveau.semestreDebut || 'S1',
      semestreFin: niveau.semestreFin || 'S2',
      creditTotal: niveau.creditTotal || 60,
      seuilValidation: niveau.seuilValidation || 10,
      actif: niveau.actif !== false
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.nom) errors.nom = "Le nom du niveau est requis";
    if (!formData.cycle) errors.cycle = "Le cycle est requis";
    if (!formData.filiere) errors.filiere = "La filière est requise";
    if (!formData.semestreDebut) errors.semestreDebut = "Le semestre de début est requis";
    if (!formData.semestreFin) errors.semestreFin = "Le semestre de fin est requis";
    
    // Vérifier que semestreDebut <= semestreFin
    const numDebut = parseInt(formData.semestreDebut.substring(1));
    const numFin = parseInt(formData.semestreFin.substring(1));
    if (numDebut > numFin) {
      errors.semestreFin = "Le semestre de fin doit être après le semestre de début";
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Sauvegarder niveau
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const data = {
        nom: formData.nom,
        cycle: formData.cycle,
        filiere: formData.filiere,
        semestreDebut: formData.semestreDebut,
        semestreFin: formData.semestreFin,
        creditTotal: parseInt(formData.creditTotal),
        seuilValidation: parseFloat(formData.seuilValidation),
        actif: formData.actif
      };
      
      if (modalMode === 'create') {
        await api.post('/niveaux', data);
        toast.success("Niveau créé avec succès");
      } else {
        await api.put(`/niveaux/${selectedNiveau._id}`, data);
        toast.success("Niveau modifié avec succès");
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

  // Supprimer niveau
  const handleDelete = async (niveau) => {
    if (!window.confirm(`Supprimer le niveau "${niveau.nom}" ?\nCette action supprimera aussi les groupes et UE associés.`)) return;
    
    try {
      await api.delete(`/niveaux/${niveau._id}`);
      toast.success("Niveau supprimé avec succès");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Obtenir le libellé du cycle
  const getCycleLabel = (cycle) => {
    const c = CYCLES.find(c => c.value === cycle);
    return c ? c.label : cycle;
  };

  // Obtenir le nom de la filière
  const getFiliereNom = (filiere) => {
    if (!filiere) return '—';
    if (typeof filiere === 'object') return `${filiere.code} - ${filiere.nom}`;
    const f = filieres.find(f => f._id === filiere);
    return f ? `${f.code} - ${f.nom}` : '—';
  };

  // Obtenir la couleur du cycle
  const getCycleColor = (cycle) => {
    switch (cycle) {
      case 'preparatoire': return 'bg-purple-100 text-purple-700';
      case 'ingenieur': return 'bg-blue-100 text-blue-700';
      case 'licence': return 'bg-green-100 text-green-700';
      case 'master': return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  if (loading) return <Spinner text="Chargement des niveaux..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Niveaux"
        subtitle="Créer, modifier et supprimer les niveaux académiques (CP1, L1, ING1, etc.)"
        action={
          <Button variant="primary" icon={FiPlus} onClick={openCreateModal}>
            Nouveau niveau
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
                placeholder="Nom du niveau..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Cycle
            </label>
            <Select
              value={filtreCycle}
              onChange={(e) => setFiltreCycle(e.target.value)}
              options={[{ value: '', label: 'Tous' }, ...CYCLES]}
              className="!bg-slate-50"
            />
          </div>
          
          <div className="w-56">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Filière
            </label>
            <Select
              value={filtreFiliere}
              onChange={(e) => setFiltreFiliere(e.target.value)}
              options={[
                { value: '', label: 'Toutes' },
                ...filieres.map(f => ({ value: f._id, label: `${f.code} - ${f.nom}` }))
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

      {/* Liste des niveaux */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Niveau</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Cycle</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Filière</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Semestres</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Crédits</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Seuil</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Statut</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {niveauxFiltres.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-slate-400">
                    <FiGrid className="mx-auto mb-2" size={32} />
                    Aucun niveau trouvé
                  </td>
                </tr>
              ) : (
                niveauxFiltres.map((niveau) => (
                  <tr key={niveau._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-blue-600">
                      {niveau.nom}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getCycleColor(niveau.cycle)}`}>
                        {getCycleLabel(niveau.cycle)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{getFiliereNom(niveau.filiere)}</td>
                    <td className="py-3 px-4 text-center">
                      {niveau.semestreDebut} → {niveau.semestreFin}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">{niveau.creditTotal}</td>
                    <td className="py-3 px-4 text-center">{niveau.seuilValidation}/20</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        niveau.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {niveau.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(niveau)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(niveau)}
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
        {niveauxFiltres.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
            <span>Total: {niveaux.length} niveaux</span>
            <span>Affichage de {niveauxFiltres.length} niveaux</span>
          </div>
        )}
      </Card>

      {/* Modal de création/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'create' ? "Créer un niveau" : "Modifier le niveau"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <Select
            label="Niveau"
            required
            value={formData.nom}
            onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
            options={[
              { value: '', label: 'Sélectionner un niveau' },
              { value: 'CP1', label: 'CP1 - Cycle Préparatoire 1ère année' },
              { value: 'CP2', label: 'CP2 - Cycle Préparatoire 2ème année' },
              { value: 'ING1', label: 'ING1 - Cycle Ingénieur 1ère année' },
              { value: 'ING2', label: 'ING2 - Cycle Ingénieur 2ème année' },
              { value: 'ING3', label: 'ING3 - Cycle Ingénieur 3ème année' },
              { value: 'L1', label: 'L1 - Licence 1ère année' },
              { value: 'L2', label: 'L2 - Licence 2ème année' },
              { value: 'L3', label: 'L3 - Licence 3ème année' },
              { value: 'M1', label: 'M1 - Master 1ère année' },
              { value: 'M2', label: 'M2 - Master 2ème année' },
            ]}
            error={formErrors.nom}
          />
          
          <Select
            label="Cycle"
            required
            value={formData.cycle}
            onChange={(e) => setFormData({ ...formData, cycle: e.target.value })}
            options={[{ value: '', label: 'Sélectionner un cycle' }, ...CYCLES]}
            error={formErrors.cycle}
          />
          
          <Select
            label="Filière"
            required
            value={formData.filiere}
            onChange={(e) => setFormData({ ...formData, filiere: e.target.value })}
            options={[
              { value: '', label: 'Sélectionner une filière' },
              ...filieres.map(f => ({ value: f._id, label: `${f.code} - ${f.nom}` }))
            ]}
            error={formErrors.filiere}
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Semestre de début"
              required
              value={formData.semestreDebut}
              onChange={(e) => setFormData({ ...formData, semestreDebut: e.target.value })}
              options={SEMESTRES}
              error={formErrors.semestreDebut}
            />
            <Select
              label="Semestre de fin"
              required
              value={formData.semestreFin}
              onChange={(e) => setFormData({ ...formData, semestreFin: e.target.value })}
              options={SEMESTRES}
              error={formErrors.semestreFin}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Crédits ECTS"
              type="number"
              required
              min="30"
              max="120"
              value={formData.creditTotal}
              onChange={(e) => setFormData({ ...formData, creditTotal: e.target.value })}
              error={formErrors.creditTotal}
            />
            <Input
              label="Seuil de validation (/20)"
              type="number"
              required
              step="0.5"
              min="0"
              max="20"
              value={formData.seuilValidation}
              onChange={(e) => setFormData({ ...formData, seuilValidation: e.target.value })}
              error={formErrors.seuilValidation}
            />
          </div>
          
          <Select
            label="Statut"
            value={formData.actif ? 'actif' : 'inactif'}
            onChange={(e) => setFormData({ ...formData, actif: e.target.value === 'actif' })}
            options={[
              { value: 'actif', label: 'Actif' },
              { value: 'inactif', label: 'Inactif' }
            ]}
          />
          
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 mb-1">ℹ️ Information</p>
            <p className="text-xs text-slate-600">
              Les semestres déterminent la durée du niveau. Exemple: CP1 = S1 à S2, L1 = S1 à S2, ING1 = S5 à S6.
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

export default GestionNiveauxPage;