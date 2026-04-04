import React from 'react';
import { useForm } from 'react-hook-form';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';

const OPTIONS_STATUT = [
  { value: 'en_cours', label: 'En cours de traitement' },
  { value: 'traitee',  label: 'Traitée' },
  { value: 'refusee',  label: 'Refusée' },
];

const StatutForm = ({ onSubmit, loading, onCancel }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { statut: 'en_cours', commentaireAgent: '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Select
        label="Nouveau statut"
        required
        options={OPTIONS_STATUT}
        error={errors.statut?.message}
        {...register('statut', { required: 'Requis' })}
      />
      <Textarea
        label="Commentaire (optionnel)"
        placeholder="Message pour l'étudiant..."
        {...register('commentaireAgent')}
      />
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          Confirmer
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
};

export default StatutForm;