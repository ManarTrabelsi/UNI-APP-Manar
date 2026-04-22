import React from 'react';
import { useForm } from 'react-hook-form';
import { FiSend, FiX, FiInfo } from 'react-icons/fi';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';

const OPTIONS_STATUT = [
  { value: 'en_cours', label: 'En cours de traitement' },
  { value: 'traitee',  label: 'Valider la demande' },
  { value: 'refusee',  label: 'Refuser la demande' },
];

const StatutForm = ({ onSubmit, loading, onCancel }) => {
  const { register, handleSubmit, watch } = useForm({ 
    defaultValues: { statut: 'en_cours', commentaireAgent: '' } 
  });

  const currentStatut = watch('statut');

  // Définition des styles dynamiques basés sur le statut sélectionné
  const getStatusColor = () => {
    switch (currentStatut) {
      case 'traitee': return 'border-emerald-500 bg-emerald-50/30';
      case 'refusee': return 'border-red-500 bg-red-50/30';
      default: return 'border-slate-200 bg-slate-50/30';
    }
  };

  const getButtonClass = () => {
    switch (currentStatut) {
      case 'traitee': return 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/10';
      case 'refusee': return 'bg-red-600 hover:bg-red-700 shadow-red-900/10';
      default: return 'bg-[#1B2D42]'; // Ton bleu marine habituel
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 animate-in fade-in duration-300">
      
      {/* Note d'information sobre */}
      <div className="flex gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
        <FiInfo className="text-slate-400 shrink-0 mt-0.5" size={16} />
        <p className="text-xs text-slate-500 leading-relaxed font-medium">
          L'étudiant sera notifié de ce changement de statut sur son espace personnel.
        </p>
      </div>

      <div className="space-y-4">
        <Select 
          label="Nouveau statut du dossier" 
          required 
          options={OPTIONS_STATUT} 
          {...register('statut')}
          className={`transition-all duration-300 ${getStatusColor()}`}
        />

        <Textarea 
          label="Message d'accompagnement" 
          placeholder="Précisez les raisons de votre décision ou les prochaines étapes..." 
          {...register('commentaireAgent')} 
          rows={4}
        />
      </div>

      {/* Actions */}
      <div className="flex flex-row-reverse gap-3 pt-4 border-t border-slate-100">
        <Button 
          type="submit" 
          loading={loading} 
          icon={FiSend}
          className={`flex-1 transition-colors duration-300 ${getButtonClass()}`}
        >
          Confirmer la décision
        </Button>
        
        <Button 
          type="button" 
          variant="secondary" 
          onClick={onCancel}
          icon={FiX}
          className="px-8 border-slate-200 text-slate-600 hover:bg-slate-50"
        >
          Annuler
        </Button>
      </div>
    </form>
  );
};

export default StatutForm;