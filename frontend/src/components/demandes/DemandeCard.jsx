import React from 'react';
import { FiCalendar, FiFileText, FiTrash2, FiEye } from 'react-icons/fi';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate, labelType } from '../../utils/helpers';

const DemandeCard = ({ demande, onVoir, onSupprimer, showEtudiant = false }) => (
  <div className="card hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <Badge type="type" value={demande.type} />
          <Badge type="statut" value={demande.statut} />
        </div>
        {showEtudiant && demande.etudiant && (
          <p className="text-sm font-medium text-secondary-700 mb-1">
            {demande.etudiant.prenom} {demande.etudiant.nom}
          </p>
        )}
        <p className="text-sm text-secondary-600 line-clamp-2">{demande.description}</p>
        <div className="flex items-center gap-4 mt-3 text-xs text-secondary-400">
          <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{formatDate(demande.createdAt)}</span>
          {demande.fichierJoint && <span className="flex items-center gap-1"><FiFileText className="w-3 h-3" />Pièce jointe</span>}
        </div>
        {demande.commentaireAgent && (
          <div className="mt-3 p-2 bg-secondary-50 rounded-lg border-l-2 border-secondary-300">
            <p className="text-xs text-secondary-600">{demande.commentaireAgent}</p>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 shrink-0">
        {onVoir && (
          <Button variant="secondary" size="sm" icon={FiEye} onClick={() => onVoir(demande)}>Voir</Button>
        )}
        {onSupprimer && demande.statut === 'en_attente' && (
          <Button variant="danger" size="sm" icon={FiTrash2} onClick={() => onSupprimer(demande._id)}>Annuler</Button>
        )}
      </div>
    </div>
  </div>
);

export default DemandeCard;