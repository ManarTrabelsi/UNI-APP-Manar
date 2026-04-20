import React, { useState, useEffect, useCallback } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, 
  FiUsers, FiUserCheck, FiUserX, FiShield, FiMail,
  FiUser, FiLock, FiEye, FiEyeOff, FiX, FiCheck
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

const ROLES = [
  { value: 'etudiant', label: 'Étudiant', color: 'blue' },
  { value: 'enseignant', label: 'Enseignant', color: 'green' },
  { value: 'scolarite', label: 'Scolarité', color: 'purple' },
  { value: 'chef_departement', label: 'Chef Département', color: 'orange' },
  { value: 'admin', label: 'Administrateur', color: 'red' },
];

const GestionUtilisateursPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filtreRole, setFiltreRole] = useState('');
  const [filtreActif, setFiltreActif] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedUser, setSelectedUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    motDePasse: '',
    role: 'etudiant',
    actif: true,
    telephone: '',
    adresse: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Charger les utilisateurs
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { limit: 500 } });
      setUsers(res.data.users || []);
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur lors du chargement des utilisateurs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filtrer les utilisateurs
  const usersFiltres = users.filter(user => {
    const matchSearch = !search || 
      user.nom?.toLowerCase().includes(search.toLowerCase()) ||
      user.prenom?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = !filtreRole || user.role === filtreRole;
    const matchActif = !filtreActif || 
      (filtreActif === 'actif' && user.actif) ||
      (filtreActif === 'inactif' && !user.actif);
    return matchSearch && matchRole && matchActif;
  });

  // Ouvrir modal de création
  const openCreateModal = () => {
    setModalMode('create');
    setSelectedUser(null);
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      motDePasse: '',
      role: 'etudiant',
      actif: true,
      telephone: '',
      adresse: ''
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Ouvrir modal d'édition
  const openEditModal = (user) => {
    setModalMode('edit');
    setSelectedUser(user);
    setFormData({
      nom: user.nom || '',
      prenom: user.prenom || '',
      email: user.email || '',
      motDePasse: '',
      role: user.role || 'etudiant',
      actif: user.actif !== false,
      telephone: user.telephone || '',
      adresse: user.adresse || ''
    });
    setFormErrors({});
    setModalOpen(true);
  };

  // Valider le formulaire
  const validateForm = () => {
    const errors = {};
    if (!formData.nom.trim()) errors.nom = "Le nom est requis";
    if (!formData.prenom.trim()) errors.prenom = "Le prénom est requis";
    if (!formData.email.trim()) errors.email = "L'email est requis";
    if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = "Email invalide";
    if (modalMode === 'create' && !formData.motDePasse) errors.motDePasse = "Le mot de passe est requis";
    if (formData.motDePasse && formData.motDePasse.length < 6) errors.motDePasse = "Minimum 6 caractères";
    if (!formData.role) errors.role = "Le rôle est requis";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Sauvegarder utilisateur
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const data = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        role: formData.role,
        actif: formData.actif,
        telephone: formData.telephone || null,
        adresse: formData.adresse || ''
      };
      
      if (modalMode === 'create') {
        data.motDePasse = formData.motDePasse;
        await api.post('/auth/inscription', data);
        toast.success("Utilisateur créé avec succès");
      } else {
        await api.patch(`/users/${selectedUser._id}`, data);
        if (formData.motDePasse) {
          await api.patch(`/users/${selectedUser._id}/password`, { motDePasse: formData.motDePasse });
        }
        toast.success("Utilisateur modifié avec succès");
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

  // Activer/Désactiver utilisateur
  const handleToggleActif = async (user) => {
    try {
      await api.patch(`/users/${user._id}/actif`);
      toast.success(`Compte ${user.actif ? 'désactivé' : 'activé'} avec succès`);
      fetchData();
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du changement de statut");
    }
  };

  // Supprimer utilisateur
  const handleDelete = async (user) => {
    if (!window.confirm(`Supprimer l'utilisateur "${user.prenom} ${user.nom}" ?\nCette action est irréversible.`)) return;
    
    try {
      await api.delete(`/users/${user._id}`);
      toast.success("Utilisateur supprimé avec succès");
      fetchData();
    } catch (error) {
      console.error("Erreur suppression:", error);
      toast.error(error?.response?.data?.message || "Erreur lors de la suppression");
    }
  };

  // Obtenir la couleur du rôle
  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-700';
      case 'scolarite': return 'bg-purple-100 text-purple-700';
      case 'enseignant': return 'bg-green-100 text-green-700';
      case 'chef_departement': return 'bg-orange-100 text-orange-700';
      default: return 'bg-blue-100 text-blue-700';
    }
  };

  // Obtenir le libellé du rôle
  const getRoleLabel = (role) => {
    const r = ROLES.find(r => r.value === role);
    return r ? r.label : role;
  };

  if (loading) return <Spinner text="Chargement des utilisateurs..." />;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <PageHeader 
        title="Gestion des Utilisateurs"
        subtitle="Gérer les comptes étudiants, enseignants, et personnels"
        action={
          <Button variant="primary" icon={FiPlus} onClick={openCreateModal}>
            Nouvel utilisateur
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
                placeholder="Nom, prénom ou email..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          
          <div className="w-48">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Rôle
            </label>
            <Select
              value={filtreRole}
              onChange={(e) => setFiltreRole(e.target.value)}
              options={[
                { value: '', label: 'Tous' },
                ...ROLES
              ]}
              className="!bg-slate-50"
            />
          </div>
          
          <div className="w-40">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Statut
            </label>
            <Select
              value={filtreActif}
              onChange={(e) => setFiltreActif(e.target.value)}
              options={[
                { value: '', label: 'Tous' },
                { value: 'actif', label: 'Actifs' },
                { value: 'inactif', label: 'Inactifs' }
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

      {/* Liste des utilisateurs */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Utilisateur</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-400">Email</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Rôle</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Statut</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Date</th>
                <th className="text-center py-3 px-4 text-xs font-bold text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {usersFiltres.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400">
                    <FiUsers className="mx-auto mb-2" size={32} />
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                usersFiltres.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                          {user.prenom?.[0]}{user.nom?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {user.prenom} {user.nom}
                          </p>
                          <p className="text-xs text-slate-400">ID: {user._id.slice(-6)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <FiMail className="text-slate-400" size={14} />
                        <span className="text-sm">{user.email}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getRoleColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        user.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {user.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center text-sm">
                      {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Modifier"
                          disabled={user._id === currentUser?._id && modalMode === 'edit'}
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleToggleActif(user)}
                          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title={user.actif ? 'Désactiver' : 'Activer'}
                          disabled={user._id === currentUser?._id}
                        >
                          {user.actif ? <FiUserX size={16} /> : <FiUserCheck size={16} />}
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer"
                          disabled={user._id === currentUser?._id}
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
        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500">
          <span>Total: {users.length} utilisateurs</span>
          <span>Affichage de {usersFiltres.length} utilisateurs</span>
        </div>
      </Card>

      {/* Modal de création/édition */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === 'create' ? "Créer un utilisateur" : "Modifier l'utilisateur"}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Prénom"
              required
              value={formData.prenom}
              onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
              error={formErrors.prenom}
            />
            <Input
              label="Nom"
              required
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              error={formErrors.nom}
            />
          </div>
          
          <Input
            label="Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            error={formErrors.email}
          />
          
          <div className="relative">
            <Input
              label={modalMode === 'create' ? "Mot de passe" : "Nouveau mot de passe (optionnel)"}
              type={showPassword ? 'text' : 'password'}
              required={modalMode === 'create'}
              value={formData.motDePasse}
              onChange={(e) => setFormData({ ...formData, motDePasse: e.target.value })}
              error={formErrors.motDePasse}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Rôle"
              required
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              options={ROLES}
              error={formErrors.role}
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
          </div>
          
          <Input
            label="Téléphone"
            value={formData.telephone}
            onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
            placeholder="Optionnel"
          />
          
          <Input
            label="Adresse"
            value={formData.adresse}
            onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
            placeholder="Optionnel"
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

export default GestionUtilisateursPage;