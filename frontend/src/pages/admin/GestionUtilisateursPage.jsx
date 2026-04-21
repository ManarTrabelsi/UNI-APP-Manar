import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../services/api';

const GererUtilisateurs = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [filterRole, setFilterRole] = useState('all');
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    motDePasse: '',
    role: 'etudiant',
    actif: true
  });

  // Charger les utilisateurs
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
const res = await api.get('/users?limit=500');
      setUsers(res.data.users || []);
    } catch (error) {
      console.error('Erreur chargement:', error);
      toast.error('Impossible de charger les utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les utilisateurs
  const filteredUsers = users.filter(user => {
    if (filterRole === 'all') return true;
    return user.role === filterRole;
  });

  // Ouvrir modal pour créer
  const openCreateModal = () => {
    setEditingUser(null);
    setForm({
      nom: '',
      prenom: '',
      email: '',
      motDePasse: '',
      role: 'etudiant',
      actif: true
    });
    setShowModal(true);
  };

  // Ouvrir modal pour modifier
  const openEditModal = (user) => {
    setEditingUser(user);
    setForm({
      nom: user.nom || '',
      prenom: user.prenom || '',
      email: user.email || '',
      motDePasse: '',
      role: user.role || 'etudiant',
      actif: user.actif !== false
    });
    setShowModal(true);
  };

  // Sauvegarder (création ou modification)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.nom || !form.prenom || !form.email) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      if (editingUser) {
        // Modification
        const updateData = {
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          role: form.role,
          actif: form.actif
        };
        await api.patch(`/users/${editingUser._id}`, updateData);
        toast.success('Utilisateur modifié avec succès');
      } else {
        // Création
        if (!form.motDePasse || form.motDePasse.length < 6) {
          toast.error('Mot de passe doit contenir au moins 6 caractères');
          return;
        }
        await api.post('/auth/inscription', {
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          motDePasse: form.motDePasse,
          role: form.role
        });
        toast.success('Utilisateur créé avec succès');
      }
      setShowModal(false);
      fetchUsers();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  // Changer statut actif/inactif
  const toggleActif = async (user) => {
    try {
      await api.patch(`/users/${user._id}/actif`);
      toast.success(`Compte ${user.actif ? 'désactivé' : 'activé'} avec succès`);
      fetchUsers();
    } catch (error) {
      console.error('Erreur changement statut:', error);
      toast.error('Erreur lors du changement de statut');
    }
  };

  // Supprimer utilisateur
  const deleteUser = async (user) => {
    if (!window.confirm(`Supprimer ${user.prenom} ${user.nom} ?`)) return;
    try {
      await api.delete(`/users/${user._id}`);
      toast.success('Utilisateur supprimé avec succès');
      fetchUsers();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const getRoleBadge = (role) => {
    const roles = {
      admin: { text: 'Admin', color: 'bg-red-100 text-red-700' },
      scolarite: { text: 'Scolarité', color: 'bg-purple-100 text-purple-700' },
      enseignant: { text: 'Enseignant', color: 'bg-blue-100 text-blue-700' },
      etudiant: { text: 'Étudiant', color: 'bg-green-100 text-green-700' },
      chef_departement: { text: 'Chef Dépt', color: 'bg-orange-100 text-orange-700' }
    };
    const r = roles[role] || { text: role, color: 'bg-slate-100 text-slate-700' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${r.color}`}>{r.text}</span>;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-slate-200 rounded w-1/4"></div>
          <div className="h-64 bg-slate-100 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="flex flex-wrap justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">👥 Gérer les utilisateurs</h1>
          <p className="text-slate-500 text-sm mt-1">Créez, modifiez et gérez les comptes</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          ➕ Nouvel utilisateur
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl border shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterRole('all')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              filterRole === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tous ({users.length})
          </button>
          <button
            onClick={() => setFilterRole('etudiant')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              filterRole === 'etudiant' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Étudiants ({users.filter(u => u.role === 'etudiant').length})
          </button>
          <button
            onClick={() => setFilterRole('enseignant')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              filterRole === 'enseignant' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Enseignants ({users.filter(u => u.role === 'enseignant').length})
          </button>
          <button
            onClick={() => setFilterRole('scolarite')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              filterRole === 'scolarite' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Scolarité ({users.filter(u => u.role === 'scolarite').length})
          </button>
          <button
            onClick={() => setFilterRole('admin')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              filterRole === 'admin' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Admins ({users.filter(u => u.role === 'admin').length})
          </button>
        </div>
      </div>

      {/* Tableau des utilisateurs */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Utilisateur</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Email</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Rôle</th>
                <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Statut</th>
                <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400">
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user._id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {user.prenom?.[0]}{user.nom?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{user.prenom} {user.nom}</p>
                          <p className="text-xs text-slate-400">ID: {user._id?.slice(-6)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-slate-600">{user.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {user.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Modifier"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => toggleActif(user)}
                          className={`p-2 rounded-lg transition ${user.actif ? 'text-orange-600 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}`}
                          title={user.actif ? 'Désactiver' : 'Activer'}
                        >
                          {user.actif ? '🔒' : '🔓'}
                        </button>
                        <button
                          onClick={() => deleteUser(user)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Supprimer"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CRÉATION/MODIFICATION */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">
                {editingUser ? '✏️ Modifier utilisateur' : '➕ Nouvel utilisateur'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Prénom *</label>
                  <input
                    type="text"
                    value={form.prenom}
                    onChange={(e) => setForm({...form, prenom: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Nom *</label>
                  <input
                    type="text"
                    value={form.nom}
                    onChange={(e) => setForm({...form, nom: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  required
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Mot de passe *</label>
                  <input
                    type="password"
                    value={form.motDePasse}
                    onChange={(e) => setForm({...form, motDePasse: e.target.value})}
                    placeholder="Minimum 6 caractères"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required={!editingUser}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Rôle</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({...form, role: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="etudiant">📚 Étudiant</option>
                  <option value="enseignant">👨‍🏫 Enseignant</option>
                  <option value="scolarite">📋 Scolarité</option>
                  <option value="admin">🔧 Admin</option>
                  <option value="chef_departement">👔 Chef département</option>
                </select>
              </div>

              {editingUser && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="actif"
                    checked={form.actif}
                    onChange={(e) => setForm({...form, actif: e.target.checked})}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <label htmlFor="actif" className="text-sm text-slate-700">Compte actif</label>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-semibold hover:bg-slate-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  {editingUser ? '💾 Enregistrer' : '➕ Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default GererUtilisateurs;