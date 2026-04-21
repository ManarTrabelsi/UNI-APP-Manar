import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';

const CreerDevoir = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [modules, setModules] = useState([]);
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
    try {
      const res = await api.get('/enseignant/mes-modules');
      console.log('Réponse API modules:', res.data);
      
      // Gérer différents formats de réponse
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
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.titre || !form.ecue || !form.dateLimite) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);
    try {
      await api.post('/assignments', form);
      toast.success('Devoir créé avec succès !');
      navigate('/enseignant/devoirs/noter');
    } catch (error) {
      console.error('Erreur création:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">📝 Créer un devoir</h1>
        <p className="text-slate-500 text-sm mt-1">Publiez un nouveau devoir pour vos étudiants</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 space-y-5">
        {/* Titre */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Titre du devoir <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="titre"
            value={form.titre}
            onChange={handleChange}
            placeholder="Ex: TD Algorithmique - Complexité"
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
          {modules.length === 0 && (
            <p className="text-amber-600 text-xs mt-1">Aucun module trouvé. Êtes-vous affecté à des modules ?</p>
          )}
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
            rows="4"
            placeholder="Décrivez le devoir, les consignes, les attendus..."
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
          />
        </div>

        {/* Date limite */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">
            Date limite <span className="text-red-500">*</span>
          </label>
          <input
            type="datetime-local"
            name="dateLimite"
            value={form.dateLimite}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            required
          />
        </div>

        {/* Coefficient et Type */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Coefficient
            </label>
            <input
              type="number"
              name="coefficient"
              value={form.coefficient}
              onChange={handleChange}
              step="0.5"
              min="0.5"
              max="5"
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Type de devoir
            </label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            >
              <option value="devoir">📝 Devoir</option>
              <option value="td">📚 TD</option>
              <option value="projet">🚀 Projet</option>
              <option value="quiz">❓ Quiz</option>
              <option value="examen_blanc">📅 Examen blanc</option>
            </select>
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
            disabled={loading || modules.length === 0}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin">⏳</span>
                Création...
              </>
            ) : (
              <>
                📤 Publier le devoir
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreerDevoir;