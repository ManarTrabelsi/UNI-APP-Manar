import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FiArrowRight, FiEye, FiEyeOff } from 'react-icons/fi';

const schema = z.object({
  email: z.string().email('Format email non valide'),
  motDePasse: z.string().min(6, 'Mot de passe trop court'),
});

const ROLES = ['Étudiant', 'Enseignant', 'Scolarité', 'Admin'];

const LoginForm = ({ onSubmit, loading, error }) => {
  const [activeRole, setActiveRole] = useState(0);
  const [showPwd, setShowPwd] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Sélecteur Simple */}
      <div className="flex gap-4 border-b border-slate-100">
        {ROLES.map((r, i) => (
          <button
            key={r}
            type="button"
            onClick={() => setActiveRole(i)}
            className={`pb-2 text-xs font-semibold transition-all ${
              activeRole === i ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        <div>
          <label className="text-xs font-semibold text-slate-700 block mb-2">Email</label>
          <input
            {...register('email')}
            placeholder="nom.prenom@issatso.tn"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          {errors.email && <span className="text-[10px] text-red-500 mt-1 block">{errors.email.message}</span>}
        </div>

        <div className="relative">
          <label className="text-xs font-semibold text-slate-700 block mb-2">Mot de passe</label>
          <input
            {...register('motDePasse')}
            type={showPwd ? 'text' : 'password'}
            placeholder="••••••••"
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          <button 
            type="button" 
            onClick={() => setShowPwd(!showPwd)}
            className="absolute right-3 top-[34px] text-slate-400"
          >
            {showPwd ? <FiEyeOff size={16}/> : <FiEye size={16}/>}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 rounded border border-red-100 text-[11px] text-red-600 font-medium">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#1B2D42] text-white py-3 rounded-md text-sm font-semibold hover:bg-blue-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? "Connexion..." : "Se connecter"}
        {!loading && <FiArrowRight size={16} />}
      </button>
    </form>
  );
};

export default LoginForm;