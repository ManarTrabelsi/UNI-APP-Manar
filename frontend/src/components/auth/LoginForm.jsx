// frontend/src/components/auth/LoginForm.jsx
import React, { useState } from 'react';
import { FiArrowRight, FiEye, FiEyeOff, FiUser, FiLock } from 'react-icons/fi';

const LoginForm = ({ onSubmit, loading, error }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', motDePasse: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Effacer l'erreur du champ quand l'utilisateur tape
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.email) {
      errors.email = "L'email est requis";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email invalide";
    }
    if (!formData.motDePasse) {
      errors.motDePasse = "Le mot de passe est requis";
    } else if (formData.motDePasse.length < 6) {
      errors.motDePasse = "Mot de passe trop court (min 6 caractères)";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData.email, formData.motDePasse);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Email */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Email institutionnel
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiUser className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="prenom.nom@issatso.rnu.tn"
            className={`
              w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-sm
              focus:outline-none focus:ring-2 transition-all duration-200
              ${fieldErrors.email 
                ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' 
                : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white'}
            `}
          />
        </div>
        {fieldErrors.email && (
          <p className="text-[11px] text-red-500 font-medium mt-1">{fieldErrors.email}</p>
        )}
      </div>

      {/* Mot de passe */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
          Mot de passe
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiLock className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            name="motDePasse"
            value={formData.motDePasse}
            onChange={handleChange}
            placeholder="••••••••"
            className={`
              w-full pl-10 pr-12 py-3 bg-slate-50 border rounded-xl text-sm
              focus:outline-none focus:ring-2 transition-all duration-200
              ${fieldErrors.motDePasse 
                ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' 
                : 'border-slate-200 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white'}
            `}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
          >
            {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
          </button>
        </div>
        {fieldErrors.motDePasse && (
          <p className="text-[11px] text-red-500 font-medium mt-1">{fieldErrors.motDePasse}</p>
        )}
      </div>

      {/* Erreur générale */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-100 rounded-xl animate-in fade-in slide-in-from-top-2">
          <p className="text-xs text-red-600 font-medium">{error}</p>
        </div>
      )}

      {/* Bouton de connexion */}
      <button
        type="submit"
        disabled={loading}
        className={`
          w-full bg-[#1B2D42] text-white py-3 rounded-xl text-sm font-bold
          flex items-center justify-center gap-2
          transition-all duration-200
          ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-900/20 active:scale-[0.98]'}
        `}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Connexion en cours...
          </>
        ) : (
          <>
            Se connecter
            <FiArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
};

export default LoginForm;