import React, { useState } from 'react';
import { toast } from 'react-toastify';
import {
  FiFileText, FiBook, FiLayers, FiCalendar,
  FiMessageSquare, FiSend, FiX, FiInfo
} from 'react-icons/fi';
import { creerDemandeCertificat } from '../../services/certificateService';

const TYPES = [
  {
    value: 'attestation_inscription',
    label: "Attestation d'inscription",
    desc: "Confirme votre inscription pour l'année en cours",
    color: 'blue',
  },
  {
    value: 'attestation_scolarite',
    label: 'Attestation de scolarité',
    desc: 'Atteste que vous poursuivez vos études',
    color: 'indigo',
  },
  {
    value: 'attestation_presence',
    label: 'Attestation de présence',
    desc: 'Confirme votre présence aux cours',
    color: 'violet',
  },
  {
    value: 'releve_notes',
    label: 'Relevé de notes',
    desc: 'Récapitulatif de vos résultats académiques',
    color: 'cyan',
  },
  {
    value: 'attestation_reussite',
    label: 'Attestation de réussite',
    desc: 'Certifie votre réussite avec mention',
    color: 'emerald',
  },
  {
    value: 'certificat_diplome',
    label: 'Certificat de diplôme',
    desc: 'Certificat provisoire en attente du diplôme',
    color: 'amber',
  },
];

const FILIERES = [
  'Informatique', 'Électronique', 'Génie Mécanique',
  'Génie Civil', 'Génie Énergétique',
];

const NIVEAUX = [
  { value: 'CP1', label: 'CP1 — Cycle Préparatoire 1' },
  { value: 'CP2', label: 'CP2 — Cycle Préparatoire 2' },
  { value: 'L1',  label: 'L1 — Licence 1' },
  { value: 'L2',  label: 'L2 — Licence 2' },
  { value: 'L3',  label: 'L3 — Licence 3' },
  { value: 'ING1', label: 'ING1 — Ingénieur 1' },
  { value: 'ING2', label: 'ING2 — Ingénieur 2' },
  { value: 'ING3', label: 'ING3 — Ingénieur 3' },
  { value: 'M1',  label: 'M1 — Master 1' },
  { value: 'M2',  label: 'M2 — Master 2' },
];

const colorMap = {
  blue:    { bg: 'bg-blue-50',    border: 'border-blue-400',   text: 'text-blue-700',   ring: 'ring-blue-400'   },
  indigo:  { bg: 'bg-indigo-50',  border: 'border-indigo-400', text: 'text-indigo-700', ring: 'ring-indigo-400' },
  violet:  { bg: 'bg-violet-50',  border: 'border-violet-400', text: 'text-violet-700', ring: 'ring-violet-400' },
  cyan:    { bg: 'bg-cyan-50',    border: 'border-cyan-400',   text: 'text-cyan-700',   ring: 'ring-cyan-400'   },
  emerald: { bg: 'bg-emerald-50', border: 'border-emerald-400',text: 'text-emerald-700',ring: 'ring-emerald-400'},
  amber:   { bg: 'bg-amber-50',   border: 'border-amber-400',  text: 'text-amber-700',  ring: 'ring-amber-400'  },
};

const Field = ({ label, icon: Icon, children, required }) => (
  <div>
    <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
      {Icon && <Icon size={14} className="text-blue-500" />}
      {label}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
  </div>
);

const DemandeForm = ({ onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1 = type, 2 = détails
  const [formData, setFormData] = useState({
    type: '',
    filiere: '',
    niveau: '',
    raison: '',
    anneeUniversitaire: '2024-2025',
  });

  const selectedType = TYPES.find(t => t.value === formData.type);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectType = (value) => {
    setFormData(prev => ({ ...prev, type: value }));
  };

  const handleNext = () => {
    if (!formData.type) {
      toast.error('Veuillez sélectionner un type de certificat');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.filiere || !formData.niveau || !formData.raison) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    if (formData.raison.length < 10) {
      toast.error('La raison doit contenir au moins 10 caractères');
      return;
    }
    setLoading(true);
    try {
      const response = await creerDemandeCertificat(formData);
      toast.success('Demande soumise avec succès !');
      if (onSuccess) onSuccess(response.certificate);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Stepper */}
      <div className="flex items-center gap-3 mb-8 px-1">
        {[1, 2].map(s => (
          <React.Fragment key={s}>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${step >= s ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'bg-slate-100 text-slate-400'}`}>
                {s}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${step >= s ? 'text-blue-700' : 'text-slate-400'}`}>
                {s === 1 ? 'Type de certificat' : 'Informations'}
              </span>
            </div>
            {s < 2 && <div className={`flex-1 h-0.5 rounded ${step > s ? 'bg-blue-400' : 'bg-slate-200'}`} />}
          </React.Fragment>
        ))}
      </div>

      {/* Étape 1 — Choix du type */}
      {step === 1 && (
        <div>
          <p className="text-sm text-slate-500 mb-4">Sélectionnez le type de certificat dont vous avez besoin :</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {TYPES.map(type => {
              const c = colorMap[type.color];
              const isSelected = formData.type === type.value;
              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => handleSelectType(type.value)}
                  className={`text-left p-4 rounded-xl border-2 transition-all duration-150
                    ${isSelected
                      ? `${c.bg} ${c.border} ring-2 ${c.ring} ring-offset-1`
                      : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  <div className={`text-sm font-semibold mb-1 ${isSelected ? c.text : 'text-slate-700'}`}>
                    {type.label}
                  </div>
                  <div className="text-xs text-slate-500">{type.desc}</div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end gap-3">
            {onCancel && (
              <button type="button" onClick={onCancel}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
                Annuler
              </button>
            )}
            <button type="button" onClick={handleNext}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm">
              Continuer →
            </button>
          </div>
        </div>
      )}

      {/* Étape 2 — Informations */}
      {step === 2 && (
        <form onSubmit={handleSubmit}>
          {/* Récap type sélectionné */}
          {selectedType && (
            <div className={`flex items-center gap-3 p-3 rounded-xl mb-6 ${colorMap[selectedType.color].bg} border ${colorMap[selectedType.color].border}`}>
              <FiInfo size={16} className={colorMap[selectedType.color].text} />
              <div>
                <span className={`text-sm font-semibold ${colorMap[selectedType.color].text}`}>{selectedType.label}</span>
                <span className="text-xs text-slate-500 ml-2">— {selectedType.desc}</span>
              </div>
              <button type="button" onClick={() => setStep(1)}
                className="ml-auto text-slate-400 hover:text-slate-600 transition-colors">
                <FiX size={16} />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
            {/* Filière */}
            <Field label="Filière" icon={FiLayers} required>
              <select name="filiere" value={formData.filiere} onChange={handleChange} required
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-700
                  focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all">
                <option value="">Sélectionner...</option>
                {FILIERES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </Field>

            {/* Niveau */}
            <Field label="Niveau" icon={FiBook} required>
              <select name="niveau" value={formData.niveau} onChange={handleChange} required
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-700
                  focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all">
                <option value="">Sélectionner...</option>
                {NIVEAUX.map(n => <option key={n.value} value={n.value}>{n.label}</option>)}
              </select>
            </Field>

            {/* Année universitaire */}
            <Field label="Année universitaire" icon={FiCalendar}>
              <input type="text" name="anneeUniversitaire" value={formData.anneeUniversitaire}
                onChange={handleChange} placeholder="2024-2025"
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-700
                  focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all" />
            </Field>
          </div>

          {/* Raison */}
          <Field label="Raison de la demande" icon={FiMessageSquare} required>
            <textarea name="raison" value={formData.raison} onChange={handleChange}
              placeholder="Expliquez brièvement la raison de votre demande (min. 10 caractères)..."
              rows={4} required minLength={10} maxLength={500}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-700
                focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all resize-none" />
            <div className="flex justify-between mt-1">
              <span className={`text-xs ${formData.raison.length < 10 ? 'text-red-400' : 'text-slate-400'}`}>
                {formData.raison.length < 10 ? `Encore ${10 - formData.raison.length} caractères requis` : '✓ Longueur suffisante'}
              </span>
              <span className="text-xs text-slate-400">{formData.raison.length}/500</span>
            </div>
          </Field>

          <div className="flex justify-between items-center mt-6">
            <button type="button" onClick={() => setStep(1)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
              ← Retour
            </button>
            <div className="flex gap-3">
              {onCancel && (
                <button type="button" onClick={onCancel}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
                  Annuler
                </button>
              )}
              <button type="submit" disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60
                  text-white text-sm font-semibold rounded-lg transition-colors shadow-sm">
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Envoi...</>
                ) : (
                  <><FiSend size={15} />Soumettre la demande</>
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default DemandeForm;
