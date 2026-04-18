import React from 'react';
import { FiCalendar, FiFileText, FiTrash2, FiEye, FiMessageSquare } from 'react-icons/fi';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate } from '../../utils/helpers';

const STATUS_CONFIG = {
  traitee:   { border: 'border-emerald-500', bg: 'bg-emerald-500' },
  refusee:   { border: 'border-red-500', bg: 'bg-red-500' },
  en_cours:  { border: 'border-blue-500', bg: 'bg-blue-500' },
  en_attente: { border: 'border-amber-500', bg: 'bg-amber-500' }
};

const DemandeCard = ({ demande, onVoir, onSupprimer, showEtudiant = false }) => {
  const config = STATUS_CONFIG[demande.statut] || STATUS_CONFIG.en_attente;

  return (
    <div className="group bg-white rounded-2xl border border-slate-100 p-1 transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/50 hover:border-blue-100">
      <div className="flex flex-col md:flex-row md:items-center gap-6 p-5">
        
        {/* Indicateur de statut stylisé */}
        <div className={`hidden md:block w-1.5 h-16 rounded-full shrink-0 ${config.bg} opacity-20 group-hover:opacity-100 transition-opacity`} />

        <div className="flex-1 min-w-0">
          {/* Header de la carte : Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge type="type" value={demande.type} />
            <Badge type="statut" value={demande.statut} />
          </div>

          {/* Info Étudiant (si Admin/Agent) */}
          {showEtudiant && demande.etudiant && (
            <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-300" />
              {demande.etudiant.prenom} {demande.etudiant.nom}
            </h4>
          )}

          {/* Description */}
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4 font-medium italic">
            "{demande.description}"
          </p>

          {/* Footer de la carte : Date & Pièces jointes */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-1 rounded-md">
              <FiCalendar className="text-blue-500" />
              {formatDate(demande.createdAt)}
            </div>
            
            {demande.fichierJoint && (
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-md">
                <FiFileText />
                Document joint
              </div>
            )}
          </div>

          {/* Commentaire de l'administration */}
          {demande.commentaireAgent && (
            <div className="mt-4 flex gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 relative overflow-hidden">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-400" />
              <FiMessageSquare className="text-slate-400 shrink-0 mt-0.5" size={14} />
              <p className="text-[11px] text-slate-600 font-medium leading-normal">
                <span className="text-[9px] font-black uppercase text-blue-500 block mb-0.5">Note administrative</span>
                {demande.commentaireAgent}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex md:flex-col gap-2 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-50">
          {onVoir && (
            <Button 
              variant="secondary" 
              size="sm" 
              className="w-full md:w-auto bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              icon={FiEye} 
              onClick={() => onVoir(demande)}
            >
              Détails
            </Button>
          )}
          
          {onSupprimer && demande.statut === 'en_attente' && (
            <Button 
              variant="danger" 
              size="sm" 
              className="w-full md:w-auto"
              icon={FiTrash2} 
              onClick={() => onSupprimer(demande._id)}
            >
              Annuler
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DemandeCard;