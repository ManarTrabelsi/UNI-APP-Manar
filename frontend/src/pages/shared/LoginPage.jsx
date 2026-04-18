import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import LoginForm from '../../components/auth/LoginForm';
import { ROLES } from '../../utils/constants';
import { extractError } from '../../utils/helpers';

const REDIRECT = {
  [ROLES.ETUDIANT]: '/etudiant/mes-demandes',
  [ROLES.AGENT]: '/agent/demandes',
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.ENSEIGNANT]: '/etudiant/mes-demandes',
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(data);
      toast.success(`Bienvenue, ${user.prenom} !`);
      navigate(REDIRECT[user.role] || '/');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* PANEL GAUCHE : Focus Logo & Simplicité */}
      <div className="hidden lg:flex flex-col justify-between w-[35%] p-16 bg-[#1B2D42]">
        <div className="flex flex-col items-start">
          {/* Remplace toute la partie du logo par ce bloc plus simple */}
<div className="mb-12">
  <img 
    src="/logo.jpeg" 
    alt="ISSATSO" 
    className="h-20 w-auto object-contain" 
  />
</div>
          
          <div className="space-y-6">
            <h1 className="text-white text-3xl font-semibold tracking-tight leading-tight">
              Portail de gestion <br /> des services académiques.
            </h1>
            <div className="w-12 h-1 bg-blue-500" />
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              Plateforme centralisée pour les étudiants et le corps enseignant de l'ISSAT Sousse.
            </p>
          </div>
        </div>

        <div className="text-slate-500 text-[11px] font-medium tracking-wide uppercase">
          © 2026 ISSAT Sousse · République Tunisienne
        </div>
      </div>

      {/* PANEL DROIT : Formulaire de connexion propre */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[340px]">
          <div className="mb-10">
            <h2 className="text-2xl font-bold text-[#1B2D42] tracking-tight">Connexion</h2>
            <p className="text-slate-500 text-sm mt-1">Identifiez-vous pour continuer</p>
          </div>

          <LoginForm onSubmit={handleSubmit} loading={loading} error={error} />

          <div className="mt-12 pt-6 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
            <span>Assistance</span>
            <span className="w-1 h-1 bg-slate-200 rounded-full" />
            <span>Règlement</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;