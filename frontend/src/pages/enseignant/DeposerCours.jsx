import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiUpload, FiFileText, FiBook, FiVideo, FiGrid,
  FiArrowLeft, FiSend, FiRefreshCw, FiAlertCircle,
  FiCheckCircle, FiFile, FiX, FiInfo, FiPaperclip
} from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const TYPE_FICHIER = [
  { value: 'pdf', label: 'PDF', icon: FiFileText, color: 'red', accept: '.pdf', mime: 'application/pdf' },
  { value: 'video', label: 'Vidéo', icon: FiVideo, color: 'violet', accept: '.mp4,.webm,.mov', mime: 'video/*' },
  { value: 'presentation', label: 'Présentation', icon: FiGrid, color: 'amber', accept: '.ppt,.pptx', mime: 'application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation' },
  { value: 'autre', label: 'Autre', icon: FiFile, color: 'slate', accept: '.doc,.docx,.zip,.rar', mime: '*' }
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
const getFileTypeFromExtension = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  if (ext === 'pdf') return 'pdf';
  if (['mp4', 'webm', 'mov'].includes(ext)) return 'video';
  if (['ppt', 'pptx'].includes(ext)) return 'presentation';
  return 'autre';
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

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
          <div className="h-20 bg-slate-100 rounded-lg" />
        </div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-32" />
          <div className="h-32 bg-slate-100 rounded-lg" />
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
   DRAG & DROP ZONE COMPONENT
───────────────────────────────────────────── */
const DragDropZone = ({ file, onFileSelect, error }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      onFileSelect(droppedFile);
    }
  };

  const handleClick = () => {
    document.getElementById('file-input').click();
  };

  const fileTypeConfig = file ? TYPE_FICHIER.find(t => t.value === getFileTypeFromExtension(file.name)) : null;
  const FileIcon = fileTypeConfig?.icon || FiFile;

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={handleClick}
      className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer ${
        dragActive
          ? 'border-blue-500 bg-blue-50 scale-[1.02]'
          : file
            ? 'border-emerald-500 bg-emerald-50'
            : error
              ? 'border-red-400 bg-red-50'
              : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50/30'
      }`}
    >
      <input
        id="file-input"
        type="file"
        className="hidden"
        onChange={(e) => onFileSelect(e.target.files[0])}
        accept={TYPE_FICHIER.map(t => t.accept).join(',')}
      />
      
      {file ? (
        <div className="flex items-center justify-center gap-4">
          <div className={`w-12 h-12 rounded-xl bg-${fileTypeConfig?.color}-100 flex items-center justify-center`}>
            <FileIcon size={22} className={`text-${fileTypeConfig?.color}-600`} />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-emerald-800 truncate max-w-[200px] sm:max-w-[300px]">
              {file.name}
            </p>
            <p className="text-[10px] text-emerald-600">
              {formatFileSize(file.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFileSelect(null);
              document.getElementById('file-input').value = '';
            }}
            className="p-1.5 hover:bg-emerald-200 rounded-lg transition-colors"
          >
            <FiX size={16} className="text-emerald-600" />
          </button>
        </div>
      ) : (
        <>
          <div className="w-14 h-14 mx-auto rounded-xl bg-slate-100 flex items-center justify-center mb-3">
            <FiUpload size={24} className="text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-slate-600">
            {dragActive ? 'Déposez votre fichier ici' : 'Glissez-déposez ou cliquez'}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            PDF, Vidéo, Présentation (max 50 MB)
          </p>
        </>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
const DeposerCours = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loadingModules, setLoadingModules] = useState(true);
  const [modules, setModules] = useState([]);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    titre: '',
    description: '',
    ecue: '',
    typeFichier: 'pdf'
  });

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    setLoadingModules(true);
    try {
      const res = await api.get('/enseignant/mes-modules');
      let modulesData = [];
      if (Array.isArray(res.data)) {
        modulesData = res.data;
      } else if (res.data && res.data.data && Array.isArray(res.data.data)) {
        modulesData = res.data.data;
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
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) {
      setFile(null);
      return;
    }
    
    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error('Fichier trop volumineux (max 50 MB)');
      return;
    }
    
    setFile(selectedFile);
    setErrors(prev => ({ ...prev, fichier: '' }));
    
    // Détection automatique du type
    const detectedType = getFileTypeFromExtension(selectedFile.name);
    setForm(prev => ({ ...prev, typeFichier: detectedType }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.titre.trim()) {
      newErrors.titre = 'Le titre est obligatoire';
    } else if (form.titre.length < 3) {
      newErrors.titre = 'Le titre doit contenir au moins 3 caractères';
    }
    
    if (!form.ecue) {
      newErrors.ecue = 'Veuillez sélectionner un module';
    }
    
    if (!file) {
      newErrors.fichier = 'Veuillez sélectionner un fichier';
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
    const formData = new FormData();
    formData.append('titre', form.titre);
    formData.append('description', form.description);
    formData.append('ecue', form.ecue);
    formData.append('typeFichier', form.typeFichier);
    formData.append('fichier', file);

    try {
      await api.post('/cours', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Cours déposé avec succès !');
      setForm({ titre: '', description: '', ecue: '', typeFichier: 'pdf' });
      setFile(null);
      setErrors({});
      document.getElementById('file-input').value = '';
    } catch (error) {
      console.error('Erreur dépôt:', error);
      toast.error(error.response?.data?.message || 'Erreur lors du dépôt du cours');
    } finally {
      setLoading(false);
    }
  };

  const selectedTypeConfig = TYPE_FICHIER.find(t => t.value === form.typeFichier) || TYPE_FICHIER[0];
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
                Déposer un cours
              </h1>
            </div>
            <p className="text-sm text-slate-500 font-medium ml-3">
              Partagez des supports pédagogiques avec vos étudiants
            </p>
          </div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-lg shadow-slate-100/50 overflow-hidden">
          {/* En-tête du formulaire */}
          <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <FiUpload size={18} className="text-emerald-600" />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Nouveau cours</h2>
                <p className="text-xs text-slate-400">Remplissez les informations ci-dessous</p>
              </div>
            </div>
          </div>

          {/* Corps du formulaire */}
          <div className="p-6 space-y-5">
            {/* Titre */}
            <InputField label="Titre du cours" required error={errors.titre} icon={FiFileText}>
              <input
                type="text"
                name="titre"
                value={form.titre}
                onChange={handleChange}
                placeholder="Ex: Chapitre 1 - Introduction à l'algorithmique"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 ${
                  errors.titre 
                    ? 'border-red-400 bg-red-50 focus:ring-red-500/20' 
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
            <InputField label="Description" icon={FiInfo} helper="Décrivez le contenu de ce cours">
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="3"
                placeholder="Décrivez le contenu de ce cours..."
                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none"
              />
            </InputField>

            {/* Type de fichier */}
            <InputField label="Type de fichier" icon={TypeIcon}>
              <div className="relative">
                <select
                  name="typeFichier"
                  value={form.typeFichier}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 appearance-none bg-white"
                >
                  {TYPE_FICHIER.map(type => {
                    const Icon = type.icon;
                    return (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    );
                  })}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <TypeIcon size={14} className={`text-${selectedTypeConfig.color}-500`} />
                </div>
              </div>
            </InputField>

            {/* Fichier - Drag & Drop */}
            <InputField 
              label="Fichier" 
              required 
              error={errors.fichier} 
              icon={FiPaperclip}
              helper="PDF, Vidéo, Présentation (max 50 MB)"
            >
              <DragDropZone 
                file={file} 
                onFileSelect={handleFileSelect} 
                error={errors.fichier}
              />
            </InputField>

            {/* Aperçu rapide */}
            {form.titre && form.ecue && (
              <div className="mt-2 p-3 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Aperçu</p>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-slate-600">
                    <FiFileText size={11} />
                    {form.titre}
                  </span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full" />
                  <span className="flex items-center gap-1 text-slate-600">
                    <TypeIcon size={11} className={`text-${selectedTypeConfig.color}-500`} />
                    {selectedTypeConfig.label}
                  </span>
                  {file && (
                    <>
                      <span className="w-1 h-1 bg-slate-300 rounded-full" />
                      <span className="flex items-center gap-1 text-slate-600">
                        <FiPaperclip size={11} />
                        {file.name.length > 30 ? file.name.substring(0, 30) + '...' : file.name}
                      </span>
                    </>
                  )}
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
                disabled={loading || !file || modules.length === 0}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-4 py-2.5 rounded-xl font-bold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <FiRefreshCw size={14} className="animate-spin" />
                    Dépôt en cours...
                  </>
                ) : (
                  <>
                    <FiUpload size={14} />
                    Publier le cours
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Information supplémentaire */}
        <div className="text-center">
          <p className="text-xs text-slate-400">
            Les étudiants pourront consulter ce cours immédiatement après publication
          </p>
        </div>
      </div>
    </div>
  );
};

export default DeposerCours;