// frontend/src/pages/shared/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import LoginForm from '../../components/auth/LoginForm';

// Mapping des rôles vers les pages de redirection
const REDIRECT_ROUTES = {
  admin: '/admin/dashboard',
  scolarite: '/scolarite/dashboard',
  enseignant: '/enseignant/mes-enseignements',
  etudiant: '/etudiant/mes-demandes',
  chef_departement: '/chef/dashboard',
};

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (email, motDePasse) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(email, motDePasse);
      toast.success(`Bienvenue ${user.prenom} ${user.nom} !`);
      const redirectPath = REDIRECT_ROUTES[user.role] || '/';
      navigate(redirectPath);
    } catch (err) {
      const message = err?.response?.data?.message || 'Email ou mot de passe incorrect';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* PANEL GAUCHE - Branding ISSAT SO */}
      <div className="hidden lg:flex flex-col justify-between w-[40%] p-12 bg-[#1B2D42]">
        <div>
          <div className="mb-12"> <img src="/logo.jpeg" alt="ISSATSO" className="h-20 w-auto object-contain" /> </div>
          <div className="space-y-4">
            <h1 className="text-white text-3xl font-bold leading-tight">
              Portail de gestion<br />des services académiques
            </h1>
            <div className="w-12 h-1 bg-blue-500 rounded-full" />
            <p className="text-slate-300 text-sm leading-relaxed">
              Plateforme centralisée pour les étudiants, enseignants et<br />
              personnels administratifs de l'ISSAT Sousse.
            </p>
          </div>
        </div>
        <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider">
          © 2025 ISSAT Sousse · République Tunisienne
        </div>
      </div>

      {/* PANEL DROIT - Formulaire de connexion */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo visible sur mobile */}
          <div className="lg:hidden flex justify-center mb-8">
            <img 
              src="/logo-issat.png" 
              alt="ISSAT SO" 
              className="h-12 w-auto object-contain"
            />
          </div>

          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-2xl font-bold text-[#1B2D42]">Connexion</h2>
            <p className="text-slate-500 text-sm mt-1">
              Accédez à votre espace personnel
            </p>
          </div>

          <LoginForm onSubmit={handleSubmit} loading={loading} error={error} />

          {/* Footer avec liens utiles */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex justify-center gap-6 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              <a href="#" className="hover:text-blue-600 transition-colors">Assistance</a>
              <span className="w-px h-3 bg-slate-200" />
              <a href="#" className="hover:text-blue-600 transition-colors">Mot de passe oublié ?</a>
              <span className="w-px h-3 bg-slate-200" />
              <a href="#" className="hover:text-blue-600 transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;