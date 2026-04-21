import React, { useState, useEffect, useCallback } from 'react';
import {
  FiPlus, FiRefreshCw, FiSearch, FiEye, FiTrash2,
  FiCheckCircle, FiXCircle, FiPaperclip, FiDownload,
  FiAlertCircle, FiClock, FiX, FiFilter
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const TYPES_DEMANDE = [
  { value: 'attestation_inscription', label: "Attestation d'inscription" },
  { value: 'releve_notes',            label: 'Relevé de notes' },
  { value: 'reclamation',             label: 'Réclamation' },
  { value: 'autre',                   label: 'Autre' },
];

const STATUT_CONFIG = {
  en_attente: { label: 'En attente', style: 'bg-amber-100 text-amber-700',   icon: FiClock },
  en_cours:   { label: 'En cours',   style: 'bg-blue-100 text-blue-700',     icon: FiRefreshCw },
  traitee:    { label: 'Traitée',    style: 'bg-emerald-100 text-emerald-700', icon: FiCheckCircle },
  refusee:    { label: 'Refusée',    style: 'bg-red-100 text-red-600',       icon: FiXCircle },
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getTypeLabel  = (type) => TYPES_DEMANDE.find((t) => t.value === type)?.label ?? type;
const getStatutConf = (s)    => STATUT_CONFIG[s] ?? STATUT_CONFIG.en_attente;

const formatDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });

const formatLongDate = (d) =>
  new Date(d).toLocaleDateString('fr-FR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });

/* ─────────────────────────────────────────────
   STATUT BADGE
───────────────────────────────────────────── */
const StatutBadge = ({ statut }) => {
  const { label, style, icon: Icon } = getStatutConf(statut);
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${style}`}>
      <Icon size={9} />
      {label}
    </span>
  );
};

/* ─────────────────────────────────────────────
   SKELETON
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="animate-pulse space-y-1">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-slate-50">
        <div className="flex-1 space-y-1.5">
          <div className="h-3 bg-slate-200 rounded w-1/3" />
          <div className="h-3 bg-slate-100 rounded w-2/3" />
        </div>
        <div className="w-20 h-5 bg-slate-100 rounded-full" />
        <div className="w-16 h-3 bg-slate-100 rounded" />
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ onNew }) => (
  <div className="py-20 flex flex-col items-center text-center px-8">
    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
      <FiPaperclip size={22} className="text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-700 text-base mb-1">Aucune demande</h3>
    <p className="text-sm text-slate-400 mb-5 max-w-xs">
      Vous n'avez pas encore soumis de demande administrative
    </p>
    <button
      onClick={onNew}
      className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
    >
      <FiPlus size={14} />
      Nouvelle demande
    </button>
  </div>
);

/* ─────────────────────────────────────────────
   FIELD ROW  (modal detail)
───────────────────────────────────────────── */
const DetailField = ({ label, children }) => (
  <div className="p-3.5 bg-slate-50 rounded-xl">
    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
    <div className="text-sm text-slate-700">{children}</div>
  </div>
);

/* ─────────────────────────────────────────────
   CREATE MODAL
───────────────────────────────────────────── */
const CreateModal = ({ open, onClose, onSuccess }) => {
  const [form, setForm]         = useState({ type: '', description: '', fichierJoint: null });
  const [errors, setErrors]     = useState({});
  const [fichierNom, setFichierNom] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const validate = () => {
    const e = {};
    if (!form.type)                          e.type = 'Requis';
    if (!form.description.trim())            e.description = 'Requis';
    else if (form.description.length < 10)   e.description = 'Minimum 10 caractères';
    else if (form.description.length > 500)  e.description = 'Maximum 500 caractères';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('type', form.type);
      fd.append('description', form.description);
      if (form.fichierJoint) fd.append('fichierJoint', form.fichierJoint);
      await api.post('/demandes', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Demande soumise avec succès');
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) { setForm((f) => ({ ...f, fichierJoint: file })); setFichierNom(file.name); }
  };

  const removeFile = () => { setForm((f) => ({ ...f, fichierJoint: null })); setFichierNom(''); };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-slate-900">Nouvelle demande</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
            <FiX size={15} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Type */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Type de demande <span className="text-red-400">*</span>
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              className={`w-full px-3 py-2.5 bg-slate-50 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 appearance-none ${
                errors.type ? 'border-red-400 bg-red-50' : 'border-slate-200'
              }`}
            >
              <option value="">Sélectionner un type</option>
              {TYPES_DEMANDE.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            {errors.type && <p className="text-[10px] text-red-500 mt-1">{errors.type}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Description <span className="text-red-400">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Décrivez votre demande en détail..."
              rows={5}
              className={`w-full px-3 py-2.5 bg-slate-50 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none ${
                errors.description ? 'border-red-400 bg-red-50' : 'border-slate-200'
              }`}
            />
            <div className="flex justify-between mt-1">
              {errors.description
                ? <p className="text-[10px] text-red-500">{errors.description}</p>
                : <span />}
              <p className="text-[10px] text-slate-400">{form.description.length}/500</p>
            </div>
          </div>

          {/* File */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Pièce jointe <span className="text-slate-400 font-normal normal-case">(optionnel)</span>
            </label>
            {fichierNom ? (
              <div className="flex items-center gap-2 px-3 py-2.5 bg-blue-50 border border-blue-200 rounded-xl">
                <FiPaperclip size={13} className="text-blue-500 shrink-0" />
                <span className="text-xs text-blue-700 flex-1 truncate">{fichierNom}</span>
                <button type="button" onClick={removeFile} className="shrink-0 p-0.5 hover:bg-blue-100 rounded text-blue-400">
                  <FiX size={12} />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200 border-dashed rounded-xl text-sm text-slate-500 hover:bg-slate-100 cursor-pointer transition-colors">
                <FiPaperclip size={13} />
                Choisir un fichier
                <input type="file" className="hidden" onChange={handleFile} accept=".pdf,.jpg,.jpeg,.png" />
              </label>
            )}
            <p className="text-[10px] text-slate-400 mt-1">PDF, JPG, PNG — max 5 MB</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting && <FiRefreshCw size={12} className="animate-spin" />}
              {submitting ? 'Envoi...' : 'Soumettre'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   DETAIL MODAL
───────────────────────────────────────────── */
const DetailModal = ({ demande, onClose }) => {
  if (!demande) return null;

  const handleDownload = () => {
    if (demande.fichierJoint) window.open(`${API_BASE}${demande.fichierJoint}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Détail de la demande</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">{getTypeLabel(demande.type)}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
            <FiX size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <DetailField label="Type">
              {getTypeLabel(demande.type)}
            </DetailField>
            <DetailField label="Statut">
              <StatutBadge statut={demande.statut} />
            </DetailField>
            <DetailField label="Soumise le">
              {formatLongDate(demande.createdAt)}
            </DetailField>
          </div>

          <DetailField label="Description">
            <span className="whitespace-pre-wrap leading-relaxed">{demande.description}</span>
          </DetailField>

          {demande.fichierJoint && (
            <div className="flex items-center justify-between p-3.5 bg-blue-50 border border-blue-100 rounded-xl">
              <div className="flex items-center gap-2">
                <FiPaperclip size={13} className="text-blue-500" />
                <span className="text-xs font-semibold text-blue-700">Pièce jointe</span>
              </div>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:text-blue-800 transition-colors"
              >
                <FiDownload size={12} />
                Télécharger
              </button>
            </div>
          )}

          {demande.commentaireAgent && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1.5">
              <div className="flex items-center gap-1.5">
                <FiCheckCircle size={12} className="text-emerald-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Réponse de l'administration</span>
              </div>
              <p className="text-sm text-slate-700">{demande.commentaireAgent}</p>
              {demande.dateTraitement && (
                <p className="text-[10px] text-emerald-600">Traité le {formatDate(demande.dateTraitement)}</p>
              )}
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors mt-2"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const MesDemandesPage = () => {
  const [demandes, setDemandes]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [filtreStatut, setFiltreStatut] = useState('');
  const [filtreType, setFiltreType]     = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailDemande, setDetailDemande] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/demandes/mes-demandes');
      setDemandes(res.data.demandes || []);
    } catch {
      toast.error('Erreur lors du chargement de vos demandes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (demande) => {
    if (demande.statut !== 'en_attente') {
      toast.error('Impossible de supprimer une demande déjà traitée');
      return;
    }
    if (!window.confirm(`Annuler la demande "${getTypeLabel(demande.type)}" ?`)) return;
    try {
      await api.delete(`/demandes/${demande._id}`);
      toast.success('Demande annulée');
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const demandesFiltrees = demandes.filter((d) => {
    const matchStatut = !filtreStatut || d.statut === filtreStatut;
    const matchType   = !filtreType   || d.type   === filtreType;
    return matchStatut && matchType;
  });

  const hasFilters = filtreStatut || filtreType;

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-5">

        {/* ── Header ── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Mes Demandes</h1>
            <p className="text-sm text-slate-500 mt-1 font-medium">
              Suivi de vos demandes administratives
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-slate-300 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              <FiRefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Actualiser</span>
            </button>
            <button
              onClick={() => setCreateOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
            >
              <FiPlus size={14} />
              <span>Nouvelle demande</span>
            </button>
          </div>
        </div>

        {/* ── Filters ── */}
        <div className="flex flex-wrap gap-3 items-center">
          <FiFilter size={13} className="text-slate-400 shrink-0" />

          {/* Statut filter */}
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setFiltreStatut('')}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                !filtreStatut ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Tous statuts
            </button>
            {Object.entries(STATUT_CONFIG).map(([key, { label }]) => (
              <button
                key={key}
                onClick={() => setFiltreStatut(key === filtreStatut ? '' : key)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  filtreStatut === key
                    ? 'bg-slate-800 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Type filter (select) */}
          <select
            value={filtreType}
            onChange={(e) => setFiltreType(e.target.value)}
            className="ml-auto px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-600 outline-none hover:border-slate-300 transition-colors appearance-none cursor-pointer"
          >
            <option value="">Tous types</option>
            {TYPES_DEMANDE.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* ── Table ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="hidden sm:grid grid-cols-[2fr_3fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-slate-100 bg-slate-50/70">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Type</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Description</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">Statut</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">Date</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">Actions</p>
          </div>

          {loading ? (
            <SkeletonLoader />
          ) : demandesFiltrees.length === 0 ? (
            <EmptyState onNew={() => setCreateOpen(true)} />
          ) : (
            <div className="divide-y divide-slate-50">
              {demandesFiltrees.map((demande) => (
                <div
                  key={demande._id}
                  className="grid grid-cols-1 sm:grid-cols-[2fr_3fr_auto_auto_auto] gap-2 sm:gap-4 px-5 py-4 hover:bg-slate-50/50 transition-colors items-center"
                >
                  {/* Type */}
                  <p className="text-sm font-semibold text-slate-800">{getTypeLabel(demande.type)}</p>

                  {/* Description */}
                  <p className="text-[11px] text-slate-500 line-clamp-2">{demande.description}</p>

                  {/* Statut */}
                  <div className="flex sm:justify-center">
                    <StatutBadge statut={demande.statut} />
                  </div>

                  {/* Date */}
                  <p className="text-[11px] text-slate-400 sm:text-center font-mono">{formatDate(demande.createdAt)}</p>

                  {/* Actions */}
                  <div className="flex items-center gap-1 sm:justify-center">
                    <button
                      onClick={() => setDetailDemande(demande)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Voir le détail"
                    >
                      <FiEye size={15} />
                    </button>
                    {demande.statut === 'en_attente' && (
                      <button
                        onClick={() => handleDelete(demande)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Annuler"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer count */}
          {!loading && demandesFiltrees.length > 0 && (
            <div className="px-5 py-3 border-t border-slate-100 flex justify-between text-[11px] text-slate-400 bg-slate-50/50">
              <span>{demandes.length} demande{demandes.length > 1 ? 's' : ''} au total</span>
              {hasFilters && (
                <span>{demandesFiltrees.length} affiché{demandesFiltrees.length > 1 ? 'es' : 'e'}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={fetchData}
      />
      <DetailModal
        demande={detailDemande}
        onClose={() => setDetailDemande(null)}
      />
    </div>
  );
};

export default MesDemandesPage;