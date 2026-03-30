import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import Input from '../ui/Input';
import Button from '../ui/Button';

const schema = z.object({
  email:      z.string().email('Email invalide'),
  motDePasse: z.string().min(6, 'Minimum 6 caractères'),
});

const LoginForm = ({ onSubmit, loading, error }) => {
  const [showPwd, setShowPwd] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}
      <Input label="Email" type="email" placeholder="vous@example.com" error={errors.email?.message} {...register('email')} />
      <div className="space-y-1">
        <label className="label">Mot de passe <span className="text-red-500">*</span></label>
        <div className="relative">
          <input type={showPwd ? 'text' : 'password'} placeholder="••••••••"
            className={`input-field pr-10 ${errors.motDePasse ? 'input-error' : ''}`}
            {...register('motDePasse')} />
          <button type="button" onClick={() => setShowPwd((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600">
            {showPwd ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
          </button>
        </div>
        {errors.motDePasse && <p className="text-xs text-red-600">{errors.motDePasse.message}</p>}
      </div>
      <Button type="submit" loading={loading} className="w-full justify-center mt-2">
        Se connecter
      </Button>
    </form>
  );
};

export default LoginForm;