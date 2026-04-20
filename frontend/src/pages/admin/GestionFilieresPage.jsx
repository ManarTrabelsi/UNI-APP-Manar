import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, 
  FiGrid, FiMap, FiUser, FiCheck, FiX, FiAlertCircle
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

const DEPARTEMENTS = [
  { value: 'informatique', label: 'Informatique' },
  { value: 'electronique', label: 'Électronique' },
  { value: 'mecanique', label: 'Mécanique' },
  { value: 'civil', label: 'Civil' },
  { value: 'energetique', label: 'Énergétique' },
];

const GestionFilieresPage = () => {
  const { user } = useAuth();
  const [filieres, setFilieres] = useState([]);
  const [directeurs, setDirecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreDepartement, setFiltreDepartement] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedFiliere, setSelectedFiliere] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    nom: '',
    departement: '',
    directeur: '',
    description: '',
    actif: true
  });
  const [formErrors, setFormErrors] = useState({});

  // Charger les données
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [filieresRes, directeursRes] = await Promise.all([
        api.get('/filieres', { params: { limit: 100 } }),
        api.get('/users', { params: { role: 'chef_departement', actif: true, limit: 100 } })
      ]);
      setFilieres(filieresRes.data.filieres || []);
      setDirecteurs(directeursRes.data.users || []);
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

  // Filtrer les filières
  const filieresFiltrees = filieres.filter(filiere => {
    const matchSearch = !search || 
      filiere.code?.toLowerCase().includes(search.toLowerCase()) ||
      filiere.nom?.toLowerCase().includes(search.toLowerCase());
    const matchDepartement = !filtreDepartement || filiere.departement === filtreDepartement;
    return matchSearch && matchDepartement;
  });

  // Ouvrir modal de création
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedFiliere(null);
    setFormData({
      code: '',
      nom: '',
      departement: '',
      directeur: '',
      description: '',
      actif: true
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Ouvrir modal d'édition
  const openEditModal = (filiere) => {
    setModalMode('edit');
    setSelectedFiliere(filiere);
    setFormData({
      code: filiere.code || '',
      nom: filiere.nom || '',
      departement: filiere.departement || '',
      directeur: filiere.directeur?._id || filiere.directeur || '',
      description: filiere.description || '',
      actif: filiere.actif !== false
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.code.trim()) errors.code = "Le code est requis";
    if (!formData.nom.trim()) errors.nom = "Le nom est requis";
    if (!formData.departement) errors.departement = "Le département est requis";
    if (formData.code && !/^[A-Z0-9]{2,10}$/i.test(formData.code)) 
      errors.code = "Le code doit contenir 2-10 caractères alphanumériques";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Sauvegarder filière
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const data = {
        code: formData.code.toUpperCase(),
        nom: formData.nom,
        departement: formData.departement,
        directeur: formData.directeur || null,
        description: formData.description,
        actif: formData.actif
      };
      
      if (modalMode === 'create') {
        await api.post('/filieres', data);
        toast.success("Filière créée avec succès");
      } else {
        await api.put(`/filieres/${selectedFiliere._id}`, data);
        toast.success("Filière modifiée avec succès");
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

  // Supprimer filière
  const handleDelete = async (filiere) => {
    if (!window.confirm(`Supprimer la filière "${filiere.code} - ${filiere.nom}" ?\nCette action est irréversible.`)) return;
    
    try {
      await api.delete(`/filieres/${filiere._id}`);
      toast.success("Filière supprimée avec succès");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Obtenir le nom du département
  const getDepartementLabel = (departement) => {
    const d = DEPARTEMENTS.find(d => d.value === departement);
    return d ? d.label : departement;
  };

  // Obtenir le nom du directeur
  const getDirecteurNom = (directeur) => {
    if (!directeur) return '—';
    if (typeof directeur === 'object') return `${directeur.prenom} ${directeur.nom}`;
    const d = directeurs.find(d => d._id === directeur);
    return d ? `${d.prenom} ${d.nom}` : '—';
  };

  if (loading) return <Spinner text="Chargement des filières..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Filières"
        subtitle="Créer, modifier et supprimer les filières de l'établissement"
        action={
          <Button variant="primary" icon={FiPlus} onClick={openCreateModal}>
            Nouvelle filière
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
          
          <div className="w-56">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Département
            </label>
            <Select
              value={filtreDepartement}
              onChange={(e) => setFiltreDepartement(e.target.value)}
              options={[
                { value: '', label: 'Tous' },
                ...DEPARTEMENTS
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

      {/* Liste des filières */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Code</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Nom</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Département</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Directeur</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Statut</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filieresFiltrees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    <FiGrid className="mx-auto mb-2" size={32} />
                    Aucune filière trouvée
                  </td>
                </tr>
              ) : (
                filieresFiltrees.map((filiere) => (
                  <tr key={filiere._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-sm font-bold text-blue-600">
                      {filiere.code}
                    </td>
                    <td className="py-3 px-4 font-semibold">{filiere.nom}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs font-medium">
                        {getDepartementLabel(filiere.departement)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{getDirecteurNom(filiere.directeur)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        filiere.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {filiere.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(filiere)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(filiere)}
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
        {filieresFiltrees.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
            <span>Total: {filieres.length} filières</span>
            <span>Affichage de {filieresFiltrees.length} filières</span>
          </div>
        )}
      </Card>

      {/* Modal de création/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'create' ? "Créer une filière" : "Modifier la filière"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Code"
              required
              placeholder="Ex: INFO"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              error={formErrors.code}
              helperText="2-10 caractères alphanumériques"
            />
            
            <Input
              label="Nom"
              required
              placeholder="Ex: Informatique"
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              error={formErrors.nom}
            />
          </div>
          
          <Select
            label="Département"
            required
            value={formData.departement}
            onChange={(e) => setFormData({ ...formData, departement: e.target.value })}
            options={[
              { value: '', label: 'Sélectionner un département' },
              ...DEPARTEMENTS
            ]}
            error={formErrors.departement}
          />
          
          <Select
            label="Directeur (Chef de département)"
            value={formData.directeur}
            onChange={(e) => setFormData({ ...formData, directeur: e.target.value })}
            options={[
              { value: '', label: 'Non assigné' },
              ...directeurs.map(d => ({ value: d._id, label: `${d.prenom} ${d.nom} (${d.email})` }))
            ]}
          />
          
          <Textarea
            label="Description"
            placeholder="Description de la filière..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
          />
          
          <Select
            label="Statut"
            value={formData.actif ? 'actif' : 'inactif'}
            onChange={(e) => setFormData({ ...formData, actif: e.target.value === 'actif' })}
            options={[
              { value: 'actif', label: 'Actif' },
              { value: 'inactif', label: 'Inactif' }
            ]}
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

export default GestionFilieresPage;