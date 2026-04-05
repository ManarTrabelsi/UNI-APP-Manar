import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import LoginForm from '../../components/auth/LoginForm';
import { ROLES } from '../../utils/constants';
import { extractError } from '../../utils/helpers';

const REDIRECT = {
  [ROLES.ETUDIANT]:   '/etudiant/mes-demandes',
  [ROLES.AGENT]:      '/agent/demandes',
  [ROLES.ADMIN]:      '/admin/dashboard',
  [ROLES.ENSEIGNANT]: '/etudiant/mes-demandes',
};

const LoginPage = () => {
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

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
    <div className="min-h-screen flex" style={{ background: '#F0EDE8' }}>

      {/* ── LEFT PANEL ── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[46%] min-h-screen p-14"
        style={{ background: '#1B2D42' }}
      >
        {/* Logo réel ISSATSO */}
        <div>
          <img
            src="/logo-issatso.jpeg"
            alt="ISSATSO"
            style={{
              height: 56,
              width: 'auto',
              objectFit: 'contain',
              filter: 'brightness(0) invert(1)',
              opacity: 0.9,
            }}
          />
        </div>

        {/* Headline */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[3px] text-[#5B8DB8] mb-7">
            Portail administratif
          </p>
          <h1 className="text-[42px] font-light text-[#D6E4F0] leading-[1.15] tracking-tight mb-7">
            Votre parcours.<br />
            <span className="font-semibold text-white">Simplifié.</span>
          </h1>
          <div style={{ width: 32, height: 1.5, background: '#5B8DB8', marginBottom: 24 }} />
          <p className="text-sm text-[#4A6F8A] leading-relaxed max-w-[280px]">
            Demandes administratives, suivi en temps réel, communication directe avec les services de scolarité.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] text-[#253D57] tracking-widest">v2.0</span>
          <span className="font-mono text-[10px] text-[#253D57] tracking-widest">2024–2025</span>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-[360px]">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <img
              src="/logo.jpeg"
              alt="ISSATSO"
              style={{ height: 36, width: 'auto', objectFit: 'contain' }}
            />
          </div>

          <p className="text-[10px] font-semibold uppercase tracking-[3px] text-[#1B2D42]/40 mb-2">
            Accès sécurisé
          </p>
          <h2 className="text-3xl font-semibold text-[#1B2D42] mb-1 tracking-tight">
            Connexion
          </h2>
          <p className="text-sm text-[#B0A898] mb-10">
            Choisissez votre profil pour continuer
          </p>

          <LoginForm onSubmit={handleSubmit} loading={loading} error={error} />

          <p className="mt-10 text-[10px] text-[#B0A898] leading-relaxed">
            Institut Supérieur des Sciences Appliquées<br />
            et de Technologie de Sousse — Accès réservé.
          </p>
        </div>
      </div>

    </div>
  );
};

export default LoginPage;