import React from 'react';
import { FiCalendar, FiFileText, FiTrash2, FiEye } from 'react-icons/fi';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate } from '../../utils/helpers';

const DemandeCard = ({ demande, onVoir, onSupprimer, showEtudiant = false }) => (
  <div
    className="bg-white transition-all"
    style={{ border: '1px solid #EDE9E4' }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = '#C8C2BA'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = '#EDE9E4'; }}
  >
    <div className="flex items-start gap-6 p-5">

      {/* Left status bar */}
      <div
        style={{
          width: 3,
          alignSelf: 'stretch',
          background:
            demande.statut === 'traitee'    ? '#16A34A'
            : demande.statut === 'refusee'  ? '#DC2626'
            : demande.statut === 'en_cours' ? '#5B8DB8'
            : '#D97706',
          flexShrink: 0,
        }}
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2.5">
          <Badge type="type"   value={demande.type} />
          <Badge type="statut" value={demande.statut} />
        </div>

        {showEtudiant && demande.etudiant && (
          <p className="text-xs font-semibold text-issatso-navy mb-1">
            {demande.etudiant.prenom} {demande.etudiant.nom}
          </p>
        )}

        <p className="text-xs text-issatso-muted leading-relaxed line-clamp-2">
          {demande.description}
        </p>

        <div className="flex items-center gap-5 mt-3">
          <span className="flex items-center gap-1.5 text-[10px] text-issatso-muted uppercase tracking-wide">
            <FiCalendar className="w-3 h-3" />
            {formatDate(demande.createdAt)}
          </span>
          {demande.fichierJoint && (
            <span className="flex items-center gap-1.5 text-[10px] text-issatso-muted uppercase tracking-wide">
              <FiFileText className="w-3 h-3" />
              Pièce jointe
            </span>
          )}
        </div>

        {demande.commentaireAgent && (
          <div
            className="mt-3 px-3 py-2 text-[11px] text-issatso-muted"
            style={{
              background: '#F5F2EF',
              borderLeft: '2px solid #5B8DB8',
            }}
          >
            {demande.commentaireAgent}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2 shrink-0">
        {onVoir && (
          <Button variant="secondary" size="sm" icon={FiEye} onClick={() => onVoir(demande)}>
            Voir
          </Button>
        )}
        {onSupprimer && demande.statut === 'en_attente' && (
          <Button variant="danger" size="sm" icon={FiTrash2} onClick={() => onSupprimer(demande._id)}>
            Annuler
          </Button>
        )}
      </div>
    </div>
  </div>
);

export default DemandeCard;