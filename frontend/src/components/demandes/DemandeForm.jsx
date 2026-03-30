import React, { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FiUpload, FiX } from 'react-icons/fi';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { TYPES_DEMANDE } from '../../utils/constants';

const schema = z.object({
  type:        z.string().min(1, 'Le type est requis'),
  description: z.string().min(10, 'Minimum 10 caractères').max(500, 'Maximum 500 caractères'),
});

const DemandeForm = ({ onSubmit, loading, defaultValues, error }) => {
  const fileRef = useRef(null);
  const [fichier, setFichier] = React.useState(null);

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
    fd.append('type',        data.type);
    fd.append('description', data.description);
    if (fichier) fd.append('fichierJoint', fichier);
    onSubmit(fd);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>
      )}

      <Select label="Type de demande" required options={[{ value: '', label: 'Sélectionner...' }, ...TYPES_DEMANDE]}
        error={errors.type?.message} {...register('type')} />

      <div>
        <Textarea label="Description" required placeholder="Décrivez votre demande en détail..."
          error={errors.description?.message} {...register('description')} />
        <p className="text-xs text-secondary-400 mt-1 text-right">{description.length}/500</p>
      </div>

      {/* Upload fichier */}
      <div>
        <label className="label">Pièce jointe (optionnel)</label>
        <div className="border-2 border-dashed border-secondary-200 rounded-lg p-4 text-center hover:border-primary-400 transition-colors cursor-pointer"
          onClick={() => fileRef.current?.click()}>
          {fichier ? (
            <div className="flex items-center justify-between">
              <p className="text-sm text-secondary-700 truncate">{fichier.name}</p>
              <button type="button" onClick={(e) => { e.stopPropagation(); setFichier(null); }}
                className="p-1 hover:bg-secondary-100 rounded text-secondary-500">
                <FiX className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <FiUpload className="w-6 h-6 text-secondary-400" />
              <p className="text-sm text-secondary-500">Cliquer pour ajouter un fichier</p>
              <p className="text-xs text-secondary-400">PDF, JPG, PNG — max 5 Mo</p>
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFileChange} />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1 justify-center">Soumettre la demande</Button>
      </div>
    </form>
  );
};

export default DemandeForm;