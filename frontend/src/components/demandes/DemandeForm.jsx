import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FiUpload, FiX, FiFile, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { TYPES_DEMANDE } from '../../utils/constants';

const schema = z.object({
  type: z.string().min(1, 'Veuillez sélectionner un type de demande'),
  description: z.string()
    .min(10, 'La description est trop courte (min. 10 caractères)')
    .max(500, 'La description est trop longue (max. 500 caractères)'),
});

const DemandeForm = ({ onSubmit, loading, defaultValues, error }) => {
  const fileRef = useRef(null);
  const [fichier, setFichier] = useState(null);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ 
    resolver: zodResolver(schema), 
    defaultValues 
  });
  
  const description = watch('description', '');

  const handleFormSubmit = (data) => {
    const fd = new FormData();
    fd.append('type', data.type);
    fd.append('description', data.description);
    if (fichier) fd.append('fichierJoint', fichier);
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Alert Erreur API */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 animate-bounce-short">
          <FiAlertCircle className="shrink-0" size={18} />
          <p className="text-xs font-bold">{error}</p>
        </div>
      )}

      {/* Sélecteur de type */}
      <Select 
        label="Nature de la demande" 
        required 
        options={[{ value: '', label: 'Choisir un type...' }, ...TYPES_DEMANDE]} 
        error={errors.type?.message} 
        {...register('type')} 
      />

      {/* Zone Description */}
      <div className="relative">
        <Textarea 
          label="Détails de la demande" 
          required 
          placeholder="Expliquez votre situation avec précision..." 
          error={errors.description?.message} 
          {...register('description')} 
        />
        <div className="absolute right-2 top-0">
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
            description.length > 450 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'
          }`}>
            {description.length} <span className="opacity-50">/ 500</span>
          </span>
        </div>
      </div>

      {/* Dropzone de fichier modernisée */}
      <div className="space-y-2">
        <label className="label flex items-center justify-between">
          Pièce jointe
          <span className="text-[10px] font-medium text-slate-400 lowercase">Format PDF ou Image</span>
        </label>
        
        <div 
          onClick={() => fileRef.current?.click()}
          className={`
            relative group flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed transition-all cursor-pointer
            ${fichier 
              ? 'border-blue-500 bg-blue-50/50' 
              : 'border-slate-200 bg-slate-50/30 hover:bg-slate-50 hover:border-blue-300'}
          `}
        >
          {fichier ? (
            <div className="flex items-center gap-4 w-full">
              <div className="w-12 h-12 flex items-center justify-center bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-200">
                <FiFile size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{fichier.name}</p>
                <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">
                  {(fichier.size / 1024 / 1024).toFixed(2)} MB • Prêt à l'envoi
                </p>
              </div>
              <button 
                type="button" 
                onClick={e => { e.stopPropagation(); setFichier(null); }}
                className="p-2 bg-white text-red-500 rounded-full shadow-sm hover:bg-red-50 transition-colors"
              >
                <FiX size={16} />
              </button>
            </div>
          ) : (
            <div className="text-center">
              <div className="mx-auto w-12 h-12 flex items-center justify-center bg-white border border-slate-200 rounded-2xl text-slate-400 group-hover:text-blue-500 group-hover:border-blue-200 transition-all mb-3 shadow-sm">
                <FiUpload size={20} />
              </div>
              <p className="text-sm font-bold text-slate-700">Cliquez pour téléverser</p>
              <p className="text-[11px] text-slate-400 mt-1">ou glissez-déposez vos documents ici</p>
            </div>
          )}
        </div>
        <input 
          ref={fileRef} 
          type="file" 
          accept=".pdf,.jpg,.jpeg,.png" 
          className="hidden" 
          onChange={e => { const f = e.target.files[0]; if (f) setFichier(f); }} 
        />
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-slate-100">
        <Button 
          type="submit" 
          loading={loading} 
          className="w-full shadow-xl shadow-blue-900/10 py-4"
          icon={!loading && FiCheckCircle}
        >
          Envoyer le dossier
        </Button>
      </div>
    </form>
  );
};

export default DemandeForm;