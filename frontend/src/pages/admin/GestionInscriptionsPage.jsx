import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiEdit2, FiTrash2, FiUserPlus, FiUsers,
  FiCalendar, FiMail, FiCheckCircle, FiXCircle,
  FiClock, FiFilter, FiX, FiSave, FiUser, FiBookOpen,
  FiChevronRight, FiInfo, FiAlertCircle, FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const STATUT_CONFIG = {
  active: { label: 'Active', color: 'emerald', icon: FiCheckCircle },
  suspendue: { label: 'Suspendue', color: 'amber', icon: FiClock },
  terminee: { label: 'Terminée', color: 'blue', icon: FiXCircle },
  reinscrite: { label: 'Réinscrite', color: 'violet', icon: FiUserPlus }
};

const getStatutConfig = (statut) => {
  return STATUT_CONFIG[statut] || { label: statut, color: 'slate', icon: FiInfo };
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

/* ─────────────────────────────────────────────
   CONFIRMATION MODAL
───────────────────────────────────────────── */
const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirmer', cancelText = 'Annuler', type = 'danger' }) => {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      icon: 'text-red-600',
      button: 'bg-gradient-to-r from-red-600 to-red-500 hover:shadow-red-500/30',
      bg: 'bg-red-50'
    },
    warning: {
      icon: 'text-amber-600',
      button: 'bg-gradient-to-r from-amber-600 to-amber-500 hover:shadow-amber-500/30',
      bg: 'bg-amber-50'
    },
    info: {
      icon: 'text-blue-600',
      button: 'bg-gradient-to-r from-blue-600 to-blue-500 hover:shadow-blue-500/30',
      bg: 'bg-blue-50'
    }
  };

  const style = typeStyles[type] || typeStyles.danger;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 text-center">
          <div className={`w-14 h-14 mx-auto rounded-full ${style.bg} flex items-center justify-center mb-4`}>
            <FiAlertCircle size={28} className={style.icon} />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
          <p className="text-sm text-slate-500 mb-6">{message}</p>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all">
              {cancelText}
            </button>
            <button onClick={onConfirm} className={`flex-1 py-2.5 ${style.button} text-white rounded-xl font-bold transition-all duration-200 shadow-md`}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   STATUT BADGE
───────────────────────────────────────────── */
const StatutBadge = ({ statut }) => {
  const config = getStatutConfig(statut);
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border bg-${config.color}-50 text-${config.color}-700 border-${config.color}-200`}>
      <Icon size={9} />
      {config.label}
    </span>
  );
};

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 rounded-lg w-48 animate-pulse" />
          <div className="h-4 bg-slate-100 rounded-lg w-64 animate-pulse" />
        </div>
        <div className="h-10 bg-slate-200 rounded-xl w-40 animate-pulse" />
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 p-4 animate-pulse">
        <div className="flex gap-4">
          <div className="h-10 bg-slate-100 rounded-lg w-48" />
          <div className="h-10 bg-slate-100 rounded-lg w-48" />
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
        <div className="h-12 bg-slate-100" />
        <div className="p-4 space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-slate-50 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   STUDENT AVATAR
───────────────────────────────────────────── */
const StudentAvatar = ({ prenom, nom, email }) => (
  <div className="flex items-center gap-3">
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
      {prenom?.[0]}{nom?.[0]}
    </div>
    <div>
      <p className="font-semibold text-slate-800 text-sm">
        {prenom} {nom}
      </p>
      <div className="flex items-center gap-1 text-[10px] text-slate-400">
        <FiMail size={8} />
        {email}
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ onAction }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-lg py-16 flex flex-col items-center text-center px-8">
    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-6">
      <FiUsers size={36} className="text-slate-300" />
    </div>
    <h3 className="text-xl font-bold text-slate-700 mb-2">Aucune inscription</h3>
    <p className="text-sm text-slate-400 max-w-md leading-relaxed mb-6">
      Aucune inscription trouvée. Cliquez sur le bouton ci-dessous pour inscrire un étudiant.
    </p>
    <button
      onClick={onAction}
      className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
    >
      <FiUserPlus size={14} />
      Nouvelle inscription
    </button>
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const GererInscriptions = () => {
  const [inscriptions, setInscriptions] = useState([]);
  const [etudiants, setEtudiants] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [niveaux, setNiveaux] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingInscription, setEditingInscription] = useState(null);
  const [filterNiveau, setFilterNiveau] = useState('');
  const [filterGroupe, setFilterGroupe] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState({ isOpen: false, inscription: null });
  const [form, setForm] = useState({
    etudiant: '',
    groupe: '',
    anneeUniversitaire: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
    statut: 'active'
  });

  useEffect(() => {
    fetchInscriptions();
    fetchEtudiants();
    fetchGroupes();
    fetchNiveaux();
    fetchFilieres();
  }, []);

  const fetchInscriptions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/inscriptions');
      setInscriptions(res.data.inscriptions || []);
    } catch (error) {
      console.error('Erreur chargement inscriptions:', error);
      toast.error('Impossible de charger les inscriptions');
    } finally {
      setLoading(false);
    }
  };

  const fetchEtudiants = async () => {
    try {
      const res = await api.get('/users?role=etudiant&limit=500');
      setEtudiants(res.data.users || []);
    } catch (error) {
      console.error('Erreur chargement etudiants:', error);
    }
  };

  const fetchGroupes = async () => {
    try {
      const res = await api.get('/groupes');
      setGroupes(res.data.groupes || []);
    } catch (error) {
      console.error('Erreur chargement groupes:', error);
    }
  };

  const fetchNiveaux = async () => {
    try {
      const res = await api.get('/niveaux');
      setNiveaux(res.data.niveaux || []);
    } catch (error) {
      console.error('Erreur chargement niveaux:', error);
    }
  };

  const fetchFilieres = async () => {
    try {
      const res = await api.get('/filieres');
      setFilieres(res.data.filieres || []);
    } catch (error) {
      console.error('Erreur chargement filieres:', error);
    }
  };

  const groupesFiltres = filterNiveau
    ? groupes.filter(g => g.niveau?._id === filterNiveau || g.niveau === filterNiveau)
    : groupes;

  let filteredInscriptions = inscriptions;
  if (filterNiveau) {
    const groupesDuNiveau = groupes.filter(g => g.niveau?._id === filterNiveau || g.niveau === filterNiveau);
    const groupeIds = groupesDuNiveau.map(g => g._id);
    filteredInscriptions = filteredInscriptions.filter(i => groupeIds.includes(i.groupe?._id || i.groupe));
  }
  if (filterGroupe) {
    filteredInscriptions = filteredInscriptions.filter(i => (i.groupe?._id || i.groupe) === filterGroupe);
  }

  const openCreateModal = () => {
    setEditingInscription(null);
    setForm({
      etudiant: '',
      groupe: '',
      anneeUniversitaire: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
      statut: 'active'
    });
    setShowModal(true);
  };

  const openEditModal = (inscription) => {
    setEditingInscription(inscription);
    setForm({
      etudiant: inscription.etudiant?._id || inscription.etudiant || '',
      groupe: inscription.groupe?._id || inscription.groupe || '',
      anneeUniversitaire: inscription.anneeUniversitaire || '',
      statut: inscription.statut || 'active'
    });
    setShowModal(true);
  };

  const openDeleteConfirm = (inscription) => {
    setDeleteConfirm({ isOpen: true, inscription });
  };

  const handleDeleteConfirm = async () => {
    const inscription = deleteConfirm.inscription;
    if (!inscription) return;
    
    try {
      await api.delete(`/inscriptions/${inscription._id}`);
      toast.success('Inscription supprimée avec succès');
      fetchInscriptions();
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error(error.response?.data?.message || 'Impossible de supprimer cette inscription');
    } finally {
      setDeleteConfirm({ isOpen: false, inscription: null });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.etudiant || !form.groupe) {
      toast.error("L'étudiant et le groupe sont obligatoires");
      return;
    }

    try {
      if (editingInscription) {
        await api.patch(`/inscriptions/${editingInscription._id}/statut`, { statut: form.statut });
        toast.success('Statut modifié avec succès');
      } else {
        await api.post('/inscriptions', {
          etudiant: form.etudiant,
          groupe: form.groupe,
          anneeUniversitaire: form.anneeUniversitaire
        });
        toast.success('Inscription créée avec succès');
      }
      setShowModal(false);
      fetchInscriptions();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const getGroupeInfo = (groupe) => {
    if (!groupe) return 'Groupe inconnu';
    const niveau = niveaux.find(n => n._id === (groupe.niveau?._id || groupe.niveau));
    const filiere = filieres.find(f => f._id === niveau?.filiere);
    return `${filiere?.code || '?'} - ${niveau?.nom || '?'} - ${groupe.nom}`;
  };

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-8 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Gérer les inscriptions
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Inscrivez les étudiants dans les groupes
            </p>
          </div>
          
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-bold rounded-xl hover:shadow-lg transition-all duration-200"
          >
            <FiUserPlus size={14} />
            Nouvelle inscription
          </button>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <FiFilter size={14} className="text-slate-400" />
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Niveau :</label>
            </div>
            <select
              value={filterNiveau}
              onChange={(e) => {
                setFilterNiveau(e.target.value);
                setFilterGroupe('');
              }}
              className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200 bg-white"
            >
              <option value="">Tous les niveaux</option>
              {niveaux.map(n => {
                const filiere = filieres.find(f => f._id === n.filiere);
                return (
                  <option key={n._id} value={n._id}>
                    {filiere?.code || '?'} - {n.nom}
                  </option>
                );
              })}
            </select>
            
            {filterNiveau && (
              <>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Groupe :</label>
                  <select
                    value={filterGroupe}
                    onChange={(e) => setFilterGroupe(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200 bg-white"
                  >
                    <option value="">Tous les groupes</option>
                    {groupesFiltres.map(g => (
                      <option key={g._id} value={g._id}>{g.nom}</option>
                    ))}
                  </select>
                </div>
                
                <button
                  onClick={() => { setFilterNiveau(''); setFilterGroupe(''); }}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1"
                >
                  <FiX size={12} />
                  Effacer
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tableau des inscriptions */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Étudiant</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Groupe</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Niveau</th>
                  <th className="text-left py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Année</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Statut</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="text-center py-3.5 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                
    </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInscriptions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-16 text-center">
                      <EmptyState onAction={openCreateModal} />
                    </td>
                  </tr>
                ) : (
                  filteredInscriptions.map(inscription => (
                    <tr key={inscription._id} className="hover:bg-slate-50/80 transition-all duration-200">
                      <td className="py-3 px-4">
                        <StudentAvatar 
                          prenom={inscription.etudiant?.prenom}
                          nom={inscription.etudiant?.nom}
                          email={inscription.etudiant?.email}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-slate-700">{inscription.groupe?.nom}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">
                          {inscription.groupe?.niveau?.nom || '?'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">{inscription.anneeUniversitaire}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <StatutBadge statut={inscription.statut} />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-[11px] text-slate-400 font-mono">
                          {formatDate(inscription.createdAt)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <button
                            onClick={() => openEditModal(inscription)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            title="Modifier le statut"
                          >
                            <FiEdit2 size={16} />
                          </button>
                          <button
                            onClick={() => openDeleteConfirm(inscription)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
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
        </div>
      </div>

      {/* MODAL CRÉATION */}
      {showModal && !editingInscription && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden" onClick={e => e.stopPropagation()}>
            
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <FiUserPlus size={18} className="text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Nouvelle inscription</h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">Inscrivez un étudiant dans un groupe</p>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                  <FiX size={18} className="text-slate-400" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <FiUser size={12} />
                  Étudiant <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={form.etudiant}
                  onChange={(e) => setForm({...form, etudiant: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200 bg-white"
                  required
                >
                  <option value="">Sélectionner un étudiant</option>
                  {etudiants.map(e => (
                    <option key={e._id} value={e._id}>{e.prenom} {e.nom} - {e.email}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <FiUsers size={12} />
                  Groupe <span className="text-red-500 text-xs">*</span>
                </label>
                <select
                  value={form.groupe}
                  onChange={(e) => setForm({...form, groupe: e.target.value})}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200 bg-white"
                  required
                >
                  <option value="">Sélectionner un groupe</option>
                  {groupes.map(g => (
                    <option key={g._id} value={g._id}>
                      {getGroupeInfo(g)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                  <FiCalendar size={12} />
                  Année universitaire
                </label>
                <input
                  type="text"
                  value={form.anneeUniversitaire}
                  onChange={(e) => setForm({...form, anneeUniversitaire: e.target.value})}
                  placeholder="2024-2025"
                  pattern="\d{4}-\d{4}"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200"
                />
                <p className="text-[10px] text-slate-400 mt-1.5">Format: 2024-2025</p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white py-2.5 rounded-xl font-bold hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <FiSave size={14} />
                  Inscrire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL MODIFICATION STATUT */}
      {showModal && editingInscription && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden" onClick={e => e.stopPropagation()}>
            
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <FiEdit2 size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Modifier le statut</h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">Changer le statut de l'inscription</p>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                  <FiX size={18} className="text-slate-400" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-5 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                    <FiUser size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {editingInscription.etudiant?.prenom} {editingInscription.etudiant?.nom}
                    </p>
                    <p className="text-[11px] text-slate-500">Groupe: {editingInscription.groupe?.nom}</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <FiInfo size={12} />
                    Statut
                  </label>
                  <select
                    value={form.statut}
                    onChange={(e) => setForm({...form, statut: e.target.value})}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all duration-200 bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="suspendue">Suspendue</option>
                    <option value="terminee">Terminée</option>
                    <option value="reinscrite">Réinscrite</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white py-2.5 rounded-xl font-bold hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    <FiSave size={14} />
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation suppression */}
      <ConfirmModal
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, inscription: null })}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'inscription"
        message={`Êtes-vous sûr de vouloir supprimer l'inscription de ${deleteConfirm.inscription?.etudiant?.prenom} ${deleteConfirm.inscription?.etudiant?.nom} ? Cette action est irréversible.`}
        confirmText="Oui, supprimer"
        cancelText="Annuler"
        type="danger"
      />
    </div>
  );
};

export default GererInscriptions;