import React, { useState, useEffect, useCallback } from 'react';
import {
  FiPlus, FiRefreshCw, FiSearch, FiEye, FiTrash2,
  FiCheckCircle, FiXCircle, FiPaperclip, FiDownload,
  FiAlertCircle, FiClock, FiX, FiFilter, FiChevronRight,
  FiUpload, FiFile, FiInfo, FiAlertTriangle
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const TYPES_DEMANDE = [
  { value: 'attestation_inscription', label: "Attestation d'inscription", icon: FiFile, color: 'blue' },
  { value: 'releve_notes',            label: 'Relevé de notes', icon: FiFile, color: 'emerald' },
  { value: 'reclamation',             label: 'Réclamation', icon: FiAlertCircle, color: 'amber' },
  { value: 'autre',                   label: 'Autre', icon: FiInfo, color: 'violet' },
];

const STATUT_CONFIG = {
  en_attente: { label: 'En attente', style: 'bg-amber-50 text-amber-700 border-amber-200', icon: FiClock, dot: 'bg-amber-500' },
  en_cours:   { label: 'En cours',   style: 'bg-blue-50 text-blue-700 border-blue-200', icon: FiRefreshCw, dot: 'bg-blue-500' },
  traitee:    { label: 'Traitée',    style: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: FiCheckCircle, dot: 'bg-emerald-500' },
  refusee:    { label: 'Refusée',    style: 'bg-red-50 text-red-600 border-red-200', icon: FiXCircle, dot: 'bg-red-500' },
};

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getTypeLabel = (type) => TYPES_DEMANDE.find((t) => t.value === type)?.label ?? type;
const getTypeConfig = (type) => TYPES_DEMANDE.find((t) => t.value === type) ?? TYPES_DEMANDE[0];
const getStatutConf = (s) => STATUT_CONFIG[s] ?? STATUT_CONFIG.en_attente;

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
  const { label, style, icon: Icon, dot } = getStatutConf(statut);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${style}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot} animate-pulse`} />
      <Icon size={9} />
      {label}
    </span>
  );
};

/* ─────────────────────────────────────────────
   CONFIRMATION MODAL - Popup personnalisée !!!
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
          {/* Icône d'avertissement */}
          <div className={`w-14 h-14 mx-auto rounded-full ${style.bg} flex items-center justify-center mb-4`}>
            <FiAlertTriangle size={28} className={style.icon} />
          </div>
          
          {/* Titre */}
          <h3 className="text-lg font-bold text-slate-800 mb-2">
            {title || 'Confirmation'}
          </h3>
          
          {/* Message */}
          <p className="text-sm text-slate-500 mb-6">
            {message || 'Êtes-vous sûr de vouloir effectuer cette action ?'}
          </p>
          
          {/* Boutons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`flex-1 py-2.5 ${style.button} text-white rounded-xl font-bold transition-all duration-200 shadow-md`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   SKELETON
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="animate-pulse">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-slate-100">
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-slate-200 rounded w-1/4" />
          <div className="h-3 bg-slate-100 rounded w-2/3" />
        </div>
        <div className="flex items-center gap-4">
          <div className="w-20 h-6 bg-slate-100 rounded-full" />
          <div className="w-16 h-3 bg-slate-100 rounded" />
          <div className="w-16 h-3 bg-slate-100 rounded" />
        </div>
      </div>
    ))}
  </div>
);

/* ─────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────── */
const EmptyState = ({ onNew, hasFilters }) => (
  <div className="py-16 flex flex-col items-center text-center px-8">
    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-5">
      <FiPaperclip size={28} className="text-slate-300" />
    </div>
    <h3 className="font-bold text-slate-700 text-lg mb-2">
      {hasFilters ? 'Aucune demande trouvée' : 'Aucune demande'}
    </h3>
    <p className="text-sm text-slate-400 max-w-xs mb-6">
      {hasFilters 
        ? 'Aucune demande ne correspond à vos filtres'
        : 'Vous n\'avez pas encore soumis de demande administrative'}
    </p>
    {!hasFilters && (
      <button
        onClick={onNew}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all duration-200"
      >
        <FiPlus size={14} />
        Nouvelle demande
      </button>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   DETAIL FIELD
───────────────────────────────────────────── */
const DetailField = ({ label, icon: Icon, children }) => (
  <div className="p-3.5 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-100">
    <div className="flex items-center gap-1.5 mb-1">
      {Icon && <Icon size={10} className="text-slate-400" />}
      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
    </div>
    <div className="text-sm text-slate-700">{children}</div>
  </div>
);

/* ─────────────────────────────────────────────
   CREATE MODAL
───────────────────────────────────────────── */
const CreateModal = ({ open, onClose, onSuccess }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ type: '', description: '', fichierJoint: null });
  const [errors, setErrors] = useState({});
  const [fichierNom, setFichierNom] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [charCount, setCharCount] = useState(0);

  if (!open) return null;

  const validateStep1 = () => {
    const e = {};
    if (!form.type) e.type = 'Veuillez sélectionner un type';
    setErrors(e);
    if (form.type) setStep(2);
    return !!form.type;
  };

  const validateStep2 = () => {
    const e = {};
    if (!form.description.trim()) e.description = 'Veuillez décrire votre demande';
    else if (form.description.length < 10) e.description = 'Minimum 10 caractères';
    else if (form.description.length > 500) e.description = 'Maximum 500 caractères';
    setErrors(e);
    if (Object.keys(e).length === 0) setStep(3);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!form.description.trim()) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('type', form.type);
      fd.append('description', form.description);
      if (form.fichierJoint) fd.append('fichierJoint', form.fichierJoint);
      await api.post('/demandes', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Demande soumise avec succès !');
      onSuccess();
      onClose();
      setStep(1);
      setForm({ type: '', description: '', fichierJoint: null });
      setFichierNom('');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file && file.size <= 5 * 1024 * 1024) {
      setForm((f) => ({ ...f, fichierJoint: file }));
      setFichierNom(file.name);
    } else if (file) {
      toast.error('Fichier trop volumineux (max 5 MB)');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file && file.size <= 5 * 1024 * 1024) {
      setForm((f) => ({ ...f, fichierJoint: file }));
      setFichierNom(file.name);
    } else if (file) {
      toast.error('Fichier trop volumineux (max 5 MB)');
    }
  };

  const removeFile = () => {
    setForm((f) => ({ ...f, fichierJoint: null }));
    setFichierNom('');
  };

  const selectedTypeConfig = getTypeConfig(form.type);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-in zoom-in-95 duration-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Nouvelle demande</h2>
              <p className="text-xs text-slate-400 mt-0.5">Étape {step} sur 3</p>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <FiX size={18} className="text-slate-400" />
            </button>
          </div>
          
          <div className="flex gap-1">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                  step >= s ? 'bg-gradient-to-r from-blue-600 to-blue-400' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="p-6 space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">
                Quel est l'objet de votre demande ?
              </label>
              <div className="grid grid-cols-2 gap-3">
                {TYPES_DEMANDE.map((type) => {
                  const Icon = type.icon;
                  const isSelected = form.type === type.value;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, type: type.value }))}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 text-left group ${
                        isSelected
                          ? `border-${type.color}-500 bg-${type.color}-50 ring-2 ring-${type.color}-500/20`
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                      }`}
                    >
                      <Icon size={24} className={`mb-2 ${isSelected ? `text-${type.color}-600` : 'text-slate-400'}`} />
                      <p className={`font-semibold text-sm ${isSelected ? `text-${type.color}-700` : 'text-slate-700'}`}>
                        {type.label}
                      </p>
                    </button>
                  );
                })}
              </div>
              {errors.type && <p className="text-xs text-red-500 mt-2">{errors.type}</p>}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all"
              >
                Annuler
              </button>
              <button
                onClick={validateStep1}
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold hover:shadow-lg transition-all"
              >
                Suivant →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2 h-2 rounded-full bg-${selectedTypeConfig.color}-500`} />
                <span className="text-xs font-medium text-slate-500">{selectedTypeConfig.label}</span>
              </div>
              <label className="block text-sm font-bold text-slate-700 mb-3">
                Décrivez votre demande en détail
              </label>
              <textarea
                value={form.description}
                onChange={(e) => {
                  setForm(f => ({ ...f, description: e.target.value }));
                  setCharCount(e.target.value.length);
                  if (errors.description) setErrors({});
                }}
                placeholder="Expliquez clairement l'objet de votre demande..."
                rows={6}
                className={`w-full p-3.5 border-2 rounded-xl text-sm outline-none transition-all resize-none focus:ring-2 ${
                  errors.description
                    ? 'border-red-400 bg-red-50 focus:ring-red-500/20'
                    : 'border-slate-200 focus:border-blue-400 focus:ring-blue-500/20'
                }`}
              />
              <div className="flex justify-between mt-2">
                {errors.description ? (
                  <p className="text-xs text-red-500">{errors.description}</p>
                ) : (
                  <p className="text-xs text-slate-400">Minimum 10 caractères</p>
                )}
                <p className={`text-xs font-mono ${charCount > 450 ? 'text-amber-600' : 'text-slate-400'}`}>
                  {charCount}/500
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all"
              >
                ← Retour
              </button>
              <button
                onClick={validateStep2}
                className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold hover:shadow-lg transition-all"
              >
                Suivant →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="p-6 space-y-5">
            <div className="p-4 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Récapitulatif</p>
              <p className="text-sm font-semibold text-slate-800">{selectedTypeConfig.label}</p>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{form.description}</p>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Pièce jointe <span className="text-xs font-normal text-slate-400">(optionnel)</span>
              </label>
              
              {fichierNom ? (
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <FiFile size={18} className="text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-emerald-800 truncate">{fichierNom}</p>
                    <p className="text-[10px] text-emerald-600">Fichier attaché</p>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="p-1.5 hover:bg-emerald-200 rounded-lg transition-colors"
                  >
                    <FiX size={14} className="text-emerald-600" />
                  </button>
                </div>
              ) : (
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('file-input').click()}
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer ${
                    dragActive
                      ? 'border-blue-500 bg-blue-50 scale-[1.02]'
                      : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/30'
                  }`}
                >
                  <input id="file-input" type="file" className="hidden" onChange={handleFile} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />
                  <FiUpload size={32} className={`mx-auto mb-3 transition-all ${dragActive ? 'text-blue-500 scale-110' : 'text-slate-400'}`} />
                  <p className="text-sm font-medium text-slate-600">
                    {dragActive ? 'Déposez votre fichier ici' : 'Glissez-déposez ou cliquez'}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">PDF, JPG, PNG, DOC — max 5 MB</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition-all"
              >
                ← Retour
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 text-white rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <FiRefreshCw size={14} className="animate-spin" />
                    Envoi...
                  </>
                ) : (
                  <>
                    <FiCheckCircle size={14} />
                    Soumettre la demande
                  </>
                )}
              </button>
            </div>
          </div>
        )}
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

  const typeConfig = getTypeConfig(demande.type);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-${typeConfig.color}-100 flex items-center justify-center`}>
                <typeConfig.icon size={18} className={`text-${typeConfig.color}-600`} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800 text-lg">{getTypeLabel(demande.type)}</h2>
                <p className="text-[10px] text-slate-400 mt-0.5">Demande administrative</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
              <FiX size={16} className="text-slate-400" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <DetailField label="Statut" icon={FiInfo}>
              <StatutBadge statut={demande.statut} />
            </DetailField>
            <DetailField label="Soumise le" icon={FiClock}>
              {formatLongDate(demande.createdAt)}
            </DetailField>
          </div>

          <DetailField label="Description" icon={FiFile}>
            <span className="whitespace-pre-wrap leading-relaxed">{demande.description}</span>
          </DetailField>

          {demande.fichierJoint && (
            <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiPaperclip size={14} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-800">Pièce jointe</p>
                  <p className="text-[9px] text-blue-600">Document joint</p>
                </div>
              </div>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-white rounded-lg hover:bg-blue-100 transition-colors"
              >
                <FiDownload size={12} />
                Télécharger
              </button>
            </div>
          )}

          {demande.commentaireAgent && (
            <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-emerald-200 rounded-full flex items-center justify-center">
                  <FiCheckCircle size={12} className="text-emerald-700" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Réponse de l'administration</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{demande.commentaireAgent}</p>
              {demande.dateTraitement && (
                <p className="text-[10px] text-emerald-600 flex items-center gap-1">
                  <FiClock size={9} />
                  Traité le {formatDate(demande.dateTraitement)}
                </p>
              )}
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-100 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-200 transition-all mt-2"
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
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtreStatut, setFiltreStatut] = useState('');
  const [filtreType, setFiltreType] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [detailDemande, setDetailDemande] = useState(null);
  
  // État pour la confirmation personnalisée
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    demandeToDelete: null
  });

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

  // Nouvelle fonction de suppression avec popup personnalisée
  const openDeleteConfirm = (demande, e) => {
    e.stopPropagation();
    if (demande.statut !== 'en_attente') {
      toast.error('Impossible de supprimer une demande déjà traitée');
      return;
    }
    setConfirmModal({
      isOpen: true,
      demandeToDelete: demande
    });
  };

  const handleDeleteConfirm = async () => {
    const demande = confirmModal.demandeToDelete;
    if (!demande) return;
    
    try {
      await api.delete(`/demandes/${demande._id}`);
      toast.success('Demande annulée avec succès');
      fetchData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur lors de la suppression');
    } finally {
      setConfirmModal({ isOpen: false, demandeToDelete: null });
    }
  };

  const closeConfirmModal = () => {
    setConfirmModal({ isOpen: false, demandeToDelete: null });
  };

  const demandesFiltrees = demandes.filter((d) => {
    const matchStatut = !filtreStatut || d.statut === filtreStatut;
    const matchType = !filtreType || d.type === filtreType;
    return matchStatut && matchType;
  });

  const hasFilters = !!(filtreStatut || filtreType);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-7 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Mes Demandes</h1>
              {demandes.length > 0 && (
                <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-[10px] font-bold rounded-full">
                  {demandes.length}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Suivi de vos demandes administratives
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:border-blue-300 hover:text-blue-600 hover:shadow-md transition-all disabled:opacity-50"
            >
              <FiRefreshCw size={13} className={loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'} />
              <span className="hidden sm:inline">Actualiser</span>
            </button>
            <button
              onClick={() => setCreateOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:shadow-lg transition-all duration-200"
            >
              <FiPlus size={14} />
              Nouvelle demande
            </button>
          </div>
        </div>

        {/* Filtres */}
        <div className="flex flex-wrap items-center gap-3">
          <FiFilter size={13} className="text-slate-400 shrink-0" />
          
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setFiltreStatut('')}
              className={`px-3.5 py-1.5 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                !filtreStatut 
                  ? 'bg-gradient-to-r from-slate-700 to-slate-600 text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              Tous statuts
            </button>
            {Object.entries(STATUT_CONFIG).map(([key, { label, dot }]) => (
              <button
                key={key}
                onClick={() => setFiltreStatut(key === filtreStatut ? '' : key)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[11px] font-bold transition-all duration-200 ${
                  filtreStatut === key
                    ? 'bg-gradient-to-r from-slate-700 to-slate-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                {label}
              </button>
            ))}
          </div>

          <select
            value={filtreType}
            onChange={(e) => setFiltreType(e.target.value)}
            className="ml-auto px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-600 outline-none hover:border-blue-300 transition-colors cursor-pointer"
          >
            <option value="">Tous types</option>
            {TYPES_DEMANDE.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Tableau des demandes */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          <div className="hidden sm:grid grid-cols-[2fr_3fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Type</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Description</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">Statut</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">Date</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center">Actions</p>
          </div>

          {loading ? (
            <SkeletonLoader />
          ) : demandesFiltrees.length === 0 ? (
            <EmptyState onNew={() => setCreateOpen(true)} hasFilters={hasFilters} />
          ) : (
            <div className="divide-y divide-slate-50">
              {demandesFiltrees.map((demande) => {
                const typeConfig = getTypeConfig(demande.type);
                const Icon = typeConfig.icon;
                return (
                  <div
                    key={demande._id}
                    className="group grid grid-cols-1 sm:grid-cols-[2fr_3fr_auto_auto_auto] gap-2 sm:gap-4 px-5 py-4 hover:bg-slate-50/80 transition-all duration-200 items-center cursor-pointer"
                    onClick={() => setDetailDemande(demande)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg bg-${typeConfig.color}-100 flex items-center justify-center`}>
                        <Icon size={13} className={`text-${typeConfig.color}-600`} />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">{getTypeLabel(demande.type)}</p>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">{demande.description}</p>
                    <div className="flex sm:justify-center">
                      <StatutBadge statut={demande.statut} />
                    </div>
                    <p className="text-[11px] text-slate-400 sm:text-center font-mono">{formatDate(demande.createdAt)}</p>
                    <div className="flex items-center gap-1 sm:justify-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setDetailDemande(demande)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Voir le détail"
                      >
                        <FiEye size={15} />
                      </button>
                      {demande.statut === 'en_attente' && (
                        <button
                          onClick={(e) => openDeleteConfirm(demande, e)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Annuler la demande"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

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

      <CreateModal open={createOpen} onClose={() => setCreateOpen(false)} onSuccess={fetchData} />
      <DetailModal demande={detailDemande} onClose={() => setDetailDemande(null)} />
      
      {/* Popup de confirmation personnalisée */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={handleDeleteConfirm}
        title="Annuler la demande"
        message={`Êtes-vous sûr de vouloir annuler la demande "${confirmModal.demandeToDelete ? getTypeLabel(confirmModal.demandeToDelete.type) : ''}" ? Cette action est irréversible.`}
        confirmText="Oui, annuler"
        cancelText="Non, garder"
        type="danger"
      />
    </div>
  );
};

export default MesDemandesPage;