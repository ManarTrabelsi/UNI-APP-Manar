import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FiUpload, FiX, FiFile } from 'react-icons/fi';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { TYPES_DEMANDE } from '../../utils/constants';

const schema = z.object({
  type:        z.string().min(1, 'Le type est requis'),
  description: z.string().min(10, 'Minimum 10 caractères').max(500, 'Maximum 500 caractères'),
});

const DemandeForm = ({ onSubmit, loading, defaultValues, error }) => {
  const fileRef            = useRef(null);
  const [fichier, setFichier] = useState(null);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const description = watch('description', '');

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) setFichier(f);
  };

  const handleFormSubmit = (data) => {
    const fd = new FormData();
    fd.append('type', data.type);
    fd.append('description', data.description);
    if (fichier) fd.append('fichierJoint', fichier);
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">

      {error && (
        <div
          className="text-xs text-red-700 px-3 py-2.5"
          style={{ background: '#FEF2F2', borderLeft: '3px solid #EF4444' }}
        >
          {error}
        </div>
      )}

      <Select
        label="Type de demande"
        required
        options={[{ value: '', label: 'Sélectionner...' }, ...TYPES_DEMANDE]}
        error={errors.type?.message}
        {...register('type')}
      />

      <div>
        <Textarea
          label="Description"
          required
          placeholder="Décrivez votre demande en détail..."
          error={errors.description?.message}
          {...register('description')}
        />
        <div className="flex justify-end mt-1.5">
          <span className="text-[10px] text-issatso-muted font-mono">
            {description.length}<span className="opacity-40">/500</span>
          </span>
        </div>
      </div>

      {/* File upload */}
      <div>
        <label className="label">Pièce jointe <span className="normal-case tracking-normal text-issatso-muted">(optionnel)</span></label>
        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer transition-colors"
          style={{
            border: fichier ? '1px solid #5B8DB8' : '1px dashed #C8C2BA',
            background: fichier ? '#EBF3FB' : 'transparent',
          }}
          onClick={() => fileRef.current?.click()}
          onMouseEnter={e => { if (!fichier) e.currentTarget.style.borderColor = '#5B8DB8'; }}
          onMouseLeave={e => { if (!fichier) e.currentTarget.style.borderColor = '#C8C2BA'; }}
        >
          {fichier ? (
            <>
              <div className="flex items-center gap-2">
                <FiFile className="w-3.5 h-3.5 text-issatso-steel" />
                <span className="text-xs text-issatso-navy truncate max-w-[200px]">{fichier.name}</span>
              </div>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); setFichier(null); }}
                className="p-1 text-issatso-muted hover:text-issatso-navy transition-colors"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <FiX className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3 w-full">
              <FiUpload className="w-3.5 h-3.5 text-issatso-muted shrink-0" />
              <div>
                <p className="text-xs text-issatso-navy">Cliquer pour ajouter un fichier</p>
                <p className="text-[10px] text-issatso-muted mt-0.5">PDF, JPG, PNG — max 5 Mo</p>
              </div>
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="pt-1">
        <Button type="submit" loading={loading} className="w-full">
          Soumettre la demande
        </Button>
      </div>
    </form>
  );
};

export default DemandeForm;