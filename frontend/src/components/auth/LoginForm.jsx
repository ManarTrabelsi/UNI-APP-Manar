import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FiEye, FiEyeOff } from 'react-icons/fi';

const schema = z.object({
  email:      z.string().email('Email invalide'),
  motDePasse: z.string().min(6, 'Minimum 6 caractères'),
});

/* Role tabs */
const ROLES_TABS = ['Étudiant', 'Enseignant', 'Personnel', 'Admin'];

const LoginForm = ({ onSubmit, loading, error }) => {
  const [showPwd,      setShowPwd]      = useState(false);
  const [activeRole,   setActiveRole]   = useState(0);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>

      {/* Role selector */}
      <div
        className="flex mb-10"
        style={{ border: '1.5px solid #C8C2BA' }}
      >
        {ROLES_TABS.map((r, i) => (
          <button
            key={r}
            type="button"
            onClick={() => setActiveRole(i)}
            className="flex-1 py-2.5 text-[10px] font-semibold uppercase tracking-widest transition-colors duration-150"
            style={{
              background:  i === activeRole ? '#1B2D42' : 'transparent',
              color:       i === activeRole ? '#D6E4F0' : '#8A9BA8',
              borderRight: i < ROLES_TABS.length - 1 ? '1px solid #C8C2BA' : 'none',
            }}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div
          className="text-xs text-red-700 mb-6 px-3 py-2.5"
          style={{ background: '#FEF2F2', borderLeft: '3px solid #EF4444' }}
        >
          {error}
        </div>
      )}

      {/* Email */}
      <div className="mb-7">
        <label className="label">Email</label>
        <input
          type="email"
          placeholder="prenom.nom@issatso.tn"
          className={`input-field ${errors.email ? 'input-error' : ''}`}
          {...register('email')}
        />
        {errors.email && (
          <p className="text-[10px] text-red-500 mt-1.5">{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div className="mb-4">
        <label className="label">Mot de passe</label>
        <div className="relative">
          <input
            type={showPwd ? 'text' : 'password'}
            placeholder="••••••••"
            className={`input-field pr-8 ${errors.motDePasse ? 'input-error' : ''}`}
            {...register('motDePasse')}
          />
          <button
            type="button"
            onClick={() => setShowPwd(v => !v)}
            className="absolute right-0 bottom-2.5 text-issatso-muted hover:text-issatso-navy transition-colors"
          >
            {showPwd
              ? <FiEyeOff className="w-4 h-4" />
              : <FiEye    className="w-4 h-4" />}
          </button>
        </div>
        {errors.motDePasse && (
          <p className="text-[10px] text-red-500 mt-1.5">{errors.motDePasse.message}</p>
        )}
      </div>

      {/* Forgot */}
      <div className="text-right mb-9">
        <a
          href="#"
          className="text-[11px] text-issatso-steel hover:text-issatso-navy transition-colors"
        >
          Mot de passe oublié
        </a>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full"
      >
        <span>{loading ? 'Connexion…' : 'Se connecter'}</span>
        <span style={{ fontSize: 16, transition: 'transform .2s' }}>→</span>
      </button>

    </form>
  );
};

export default LoginForm;