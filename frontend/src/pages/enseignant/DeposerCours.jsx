import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';

const DeposerCours = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [modules, setModules] = useState([]);
  const [file, setFile] = useState(null);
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
    try {
      const res = await api.get('/enseignant/mes-modules');
      let modulesData = [];
      if (Array.isArray(res.data)) {
        modulesData = res.data;
      } else if (res.data && res.data.data && Array.isArray(res.data.data)) {
        modulesData = res.data.data;
      }
      setModules(modulesData);
    } catch (error) {
      console.error('Erreur chargement modules:', error);
      toast.error('Impossible de charger vos modules');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (selectedFile.size > maxSize) {
        toast.error('Fichier trop volumineux (max 50MB)');
        return;
      }
      setFile(selectedFile);
      
      // Détecter automatiquement le type
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      if (ext === 'pdf') setForm(f => ({ ...f, typeFichier: 'pdf' }));
      else if (['mp4', 'webm', 'mov'].includes(ext)) setForm(f => ({ ...f, typeFichier: 'video' }));
      else if (['ppt', 'pptx'].includes(ext)) setForm(f => ({ ...f, typeFichier: 'presentation' }));
      else setForm(f => ({ ...f, typeFichier: 'autre' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.titre || !form.ecue) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    
    if (!file) {
      toast.error('Veuillez sélectionner un fichier');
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
      document.getElementById('file-input').value = '';
    } catch (error) {
      console.error('Erreur dépôt:', error);
      toast.error(error.response?.data?.message || 'Erreur lors du dépôt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">📤 Déposer un cours</h1>
        <p className="text-slate-500 text-sm mt-1">Partagez des supports pédagogiques avec vos étudiants</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 space-y-5">
        {/* Titre */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Titre du cours <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="titre"
            value={form.titre}
            onChange={handleChange}
            placeholder="Ex: Chapitre 1 - Introduction à l'algorithmique"
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            required
          />
        </div>

        {/* Module */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Module (ECUE) <span className="text-red-500">*</span>
          </label>
          <select
            name="ecue"
            value={form.ecue}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            required
          >
            <option value="">Sélectionner un module</option>
            {modules.map(module => (
              <option key={module._id} value={module._id}>
                {module.codeECUE} - {module.nom}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="3"
            placeholder="Décrivez le contenu de ce cours..."
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
          />
        </div>

        {/* Type de fichier */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Type de fichier
          </label>
          <select
            name="typeFichier"
            value={form.typeFichier}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            <option value="pdf">📄 PDF</option>
            <option value="video">🎥 Vidéo</option>
            <option value="presentation">📊 Présentation</option>
            <option value="autre">📎 Autre</option>
          </select>
        </div>

        {/* Fichier */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Fichier <span className="text-red-500">*</span>
          </label>
          <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-blue-400 transition">
            <input
              id="file-input"
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept=".pdf,.mp4,.ppt,.pptx,.doc,.docx"
            />
            <label htmlFor="file-input" className="cursor-pointer">
              {file ? (
                <div className="text-green-600">
                  <div className="text-3xl mb-2">✅</div>
                  <p className="font-semibold">{file.name}</p>
                  <p className="text-xs mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div className="text-slate-400">
                  <div className="text-3xl mb-2">📁</div>
                  <p className="font-semibold">Cliquez pour sélectionner un fichier</p>
                  <p className="text-xs mt-1">PDF, Vidéo, Présentation (max 50MB)</p>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Boutons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/enseignant/dashboard')}
            className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-semibold hover:bg-slate-50 transition"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading || !file}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin">⏳</span>
                Dépôt en cours...
              </>
            ) : (
              <>
                📤 Publier le cours
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DeposerCours;