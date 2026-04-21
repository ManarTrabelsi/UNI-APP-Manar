import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiFileText, FiBook, FiCalendar, FiAward, FiType, 
  FiArrowLeft, FiSend, FiRefreshCw, FiAlertCircle,
  FiCheckCircle, FiClock, FiInfo
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const TYPE_DEVOIR = [
  { value: 'devoir', label: 'Devoir', icon: FiFileText, color: 'blue' },
  { value: 'td', label: 'TD', icon: FiBook, color: 'emerald' },
  { value: 'projet', label: 'Projet', icon: FiAward, color: 'violet' },
  { value: 'quiz', label: 'Quiz', icon: FiCheckCircle, color: 'amber' },
  { value: 'examen_blanc', label: 'Examen blanc', icon: FiCalendar, color: 'red' }
];

/* ─────────────────────────────────────────────
   SKELETON LOADER
───────────────────────────────────────────── */
const SkeletonLoader = () => (
  <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="h-8 bg-slate-200 rounded-lg w-48 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded-lg w-64 animate-pulse" />
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-5 animate-pulse">
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-32" />
          <div className="h-10 bg-slate-100 rounded-lg" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-32" />
          <div className="h-10 bg-slate-100 rounded-lg" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-32" />
          <div className="h-24 bg-slate-100 rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-32" />
            <div className="h-10 bg-slate-100 rounded-lg" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-32" />
            <div className="h-10 bg-slate-100 rounded-lg" />
          </div>
        </div>
        <div className="flex gap-3 pt-4">
          <div className="flex-1 h-10 bg-slate-100 rounded-lg" />
          <div className="flex-1 h-10 bg-slate-200 rounded-lg" />
        </div>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────
   INPUT FIELD COMPONENT
───────────────────────────────────────────── */
const InputField = ({ label, required, error, icon: Icon, children, helper }) => (
  <div className="space-y-2">
    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
      {Icon && <Icon size={14} className="text-slate-400" />}
      {label}
      {required && <span className="text-red-500 text-xs">*</span>}
    </label>
    {children}
    {error && (
      <p className="flex items-center gap-1 text-xs text-red-500 mt-1">
        <FiAlertCircle size={10} />
        {error}
      </p>
    )}
    {helper && !error && (
      <p className="flex items-center gap-1 text-xs text-slate-400 mt-1">
        <FiInfo size={10} />
        {helper}
      </p>
    )}
  </div>
);

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const CreerDevoir = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [modules, setModules] = useState([]);
  const [loadingModules, setLoadingModules] = useState(true);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    titre: '',
    description: '',
    ecue: '',
    dateLimite: '',
    coefficient: 1,
    type: 'devoir'
  });

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    setLoadingModules(true);
    try {
      const res = await api.get('/enseignant/mes-modules');
      
      let modulesData = [];
      if (res.data && Array.isArray(res.data)) {
        modulesData = res.data;
      } else if (res.data && res.data.data && Array.isArray(res.data.data)) {
        modulesData = res.data.data;
      } else if (res.data && res.data.modules && Array.isArray(res.data.modules)) {
        modulesData = res.data.modules;
      }
      
      setModules(modulesData);
      
      if (modulesData.length === 0) {
        toast.info('Aucun module trouvé. Contactez l\'administrateur.');
      }
    } catch (error) {
      console.error('Erreur chargement modules:', error);
      toast.error('Impossible de charger vos modules');
    } finally {
      setLoadingModules(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.titre.trim()) {
      newErrors.titre = 'Le titre est obligatoire';
    } else if (form.titre.length < 3) {
      newErrors.titre = 'Le titre doit contenir au moins 3 caractères';
    } else if (form.titre.length > 100) {
      newErrors.titre = 'Le titre ne doit pas dépasser 100 caractères';
    }
    
    if (!form.ecue) {
      newErrors.ecue = 'Veuillez sélectionner un module';
    }
    
    if (!form.dateLimite) {
      newErrors.dateLimite = 'La date limite est obligatoire';
    } else {
      const selectedDate = new Date(form.dateLimite);
      const now = new Date();
      if (selectedDate < now) {
        newErrors.dateLimite = 'La date limite doit être dans le futur';
      }
    }
    
    if (form.coefficient < 0.5 || form.coefficient > 10) {
      newErrors.coefficient = 'Le coefficient doit être entre 0.5 et 10';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    setLoading(true);
    try {
      await api.post('/assignments', form);
      toast.success('Devoir créé avec succès !');
      navigate('/enseignant/devoirs/noter');
    } catch (error) {
      console.error('Erreur création:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la création du devoir');
    } finally {
      setLoading(false);
    }
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const selectedTypeConfig = TYPE_DEVOIR.find(t => t.value === form.type) || TYPE_DEVOIR[0];
  const TypeIcon = selectedTypeConfig.icon;

  if (loadingModules) {
    return <SkeletonLoader />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100/50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/enseignant/dashboard')}
            className="p-2 hover:bg-white rounded-xl transition-colors duration-200"
          >
            <FiArrowLeft size={20} className="text-slate-500" />
          </button>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-1 h-7 bg-gradient-to-b from-blue-600 to-blue-400 rounded-full" />
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                Créer un devoir
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Publiez un nouveau devoir pour vos étudiants
            </p>
          </div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          {/* En-tête du formulaire */}
          <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <FiFileText size={18} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Nouveau devoir</h2>
                <p className="text-xs text-slate-400">Remplissez les informations ci-dessous</p>
              </div>
            </div>
          </div>

          {/* Corps du formulaire */}
          <div className="p-6 space-y-5">
            {/* Titre */}
            <InputField label="Titre du devoir" required error={errors.titre} icon={FiFileText}>
              <input
                type="text"
                name="titre"
                value={form.titre}
                onChange={handleChange}
                placeholder="Ex: TD Algorithmique - Complexité"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 ${
                  errors.titre 
                    ? 'border-red-400 bg-red-50 focus:ring-red-500/20 focus:border-red-400' 
                    : 'border-slate-200 focus:border-blue-400 focus:ring-blue-500/20'
                }`}
              />
            </InputField>

            {/* Module */}
            <InputField label="Module (ECUE)" required error={errors.ecue} icon={FiBook}>
              <select
                name="ecue"
                value={form.ecue}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 ${
                  errors.ecue 
                    ? 'border-red-400 bg-red-50 focus:ring-red-500/20' 
                    : 'border-slate-200 focus:border-blue-400 focus:ring-blue-500/20'
                }`}
              >
                <option value="">Sélectionner un module</option>
                {modules.map(module => (
                  <option key={module._id} value={module._id}>
                    {module.codeECUE} - {module.nom}
                  </option>
                ))}
              </select>
              {modules.length === 0 && (
                <p className="flex items-center gap-1 text-xs text-amber-600 mt-1">
                  <FiAlertCircle size={10} />
                  Aucun module trouvé. Êtes-vous affecté à des modules ?
                </p>
              )}
            </InputField>

            {/* Description */}
            <InputField label="Description" icon={FiInfo} helper="Décrivez les consignes et attendus du devoir">
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="4"
                placeholder="Décrivez le devoir, les consignes, les attendus..."
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none"
              />
            </InputField>

            {/* Date limite */}
            <InputField label="Date limite" required error={errors.dateLimite} icon={FiCalendar}>
              <input
                type="datetime-local"
                name="dateLimite"
                value={form.dateLimite}
                onChange={handleChange}
                min={getMinDateTime()}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 ${
                  errors.dateLimite 
                    ? 'border-red-400 bg-red-50 focus:ring-red-500/20' 
                    : 'border-slate-200 focus:border-blue-400 focus:ring-blue-500/20'
                }`}
              />
            </InputField>

            {/* Coefficient et Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Coefficient */}
              <InputField label="Coefficient" icon={FiAward} helper="Entre 0.5 et 10">
                <input
                  type="number"
                  name="coefficient"
                  value={form.coefficient}
                  onChange={handleChange}
                  step="0.5"
                  min="0.5"
                  max="10"
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
                />
              </InputField>

              {/* Type */}
              <InputField label="Type de devoir" icon={FiType}>
                <div className="relative">
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 appearance-none bg-white"
                  >
                    {TYPE_DEVOIR.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <TypeIcon size={14} className={`text-${selectedTypeConfig.color}-500`} />
                  </div>
                </div>
              </InputField>
            </div>

            {/* Aperçu rapide */}
            {form.titre && form.dateLimite && (
              <div className="mt-2 p-3 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Aperçu</p>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-slate-600">
                    <FiFileText size={11} />
                    {form.titre}
                  </span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full" />
                  <span className="flex items-center gap-1 text-slate-600">
                    <FiCalendar size={11} />
                    {form.dateLimite ? new Date(form.dateLimite).toLocaleDateString('fr-FR') : 'Date non définie'}
                  </span>
                  <span className="flex items-center gap-1 text-slate-600">
                    <FiAward size={11} />
                    Coeff {form.coefficient}
                  </span>
                </div>
              </div>
            )}

            {/* Boutons d'action */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => navigate('/enseignant/dashboard')}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading || modules.length === 0}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2.5 rounded-xl font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <FiRefreshCw size={14} className="animate-spin" />
                    Création...
                  </>
                ) : (
                  <>
                    <FiSend size={14} />
                    Publier le devoir
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Information supplémentaire */}
        <div className="text-center">
          <p className="text-xs text-slate-400">
            Les étudiants pourront voir ce devoir et soumettre leurs copies jusqu'à la date limite
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreerDevoir;