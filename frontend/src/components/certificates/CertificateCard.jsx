import React from 'react';
import {
  FiDownload, FiEye, FiClock, FiCheckCircle,
  FiXCircle, FiFileText, FiZap, FiUser,
  FiLayers, FiBook, FiCalendar
} from 'react-icons/fi';

const TYPE_META = {
  attestation_inscription: { label: "Attestation d'inscription", color: 'blue'    },
  attestation_scolarite:   { label: 'Attestation de scolarité',  color: 'indigo'  },
  attestation_presence:    { label: 'Attestation de présence',   color: 'violet'  },
  releve_notes:            { label: 'Relevé de notes',           color: 'cyan'    },
  attestation_reussite:    { label: 'Attestation de réussite',   color: 'emerald' },
  certificat_diplome:      { label: 'Certificat de diplôme',     color: 'amber'   },
  autre:                   { label: 'Autre',                     color: 'slate'   },
};

const STATUT_META = {
  en_attente: { label: 'En attente',  bg: 'bg-amber-50',   text: 'text-amber-700',   dot: 'bg-amber-400',   icon: FiClock        },
  en_cours:   { label: 'En cours',    bg: 'bg-blue-50',    text: 'text-blue-700',    dot: 'bg-blue-400',    icon: FiClock        },
  genere:     { label: 'Généré',      bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400', icon: FiCheckCircle  },
  telecharge: { label: 'Téléchargé',  bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-400', icon: FiCheckCircle  },
  archive:    { label: 'Archivé',     bg: 'bg-slate-100',  text: 'text-slate-600',   dot: 'bg-slate-400',   icon: FiFileText     },
  refuse:     { label: 'Refusé',      bg: 'bg-red-50',     text: 'text-red-700',     dot: 'bg-red-400',     icon: FiXCircle      },
};

const COLOR_TOP = {
  blue:    'from-blue-500 to-blue-600',
  indigo:  'from-indigo-500 to-indigo-600',
  violet:  'from-violet-500 to-violet-600',
  cyan:    'from-cyan-500 to-cyan-600',
  emerald: 'from-emerald-500 to-emerald-600',
  amber:   'from-amber-500 to-amber-600',
  slate:   'from-slate-500 to-slate-600',
};

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const CertificateCard = ({ certificate, onView, onDownload, onGenerate, isAdmin }) => {
  const typeMeta   = TYPE_META[certificate.type]   || TYPE_META.autre;
  const statutMeta = STATUT_META[certificate.statut] || STATUT_META.en_attente;
  const StatutIcon = statutMeta.icon;
  const topGrad    = COLOR_TOP[typeMeta.color];

  const canDownload = ['genere', 'telecharge', 'archive'].includes(certificate.statut);
  const canGenerate = isAdmin &&
    ['en_attente', 'en_cours'].includes(certificate.statut) &&
    !certificate.fichierPDF;

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-md border border-slate-100 overflow-hidden
      transition-all duration-200 hover:-translate-y-0.5 flex flex-col">

      {/* Bande colorée en haut */}
      <div className={`h-1.5 bg-gradient-to-r ${topGrad}`} />

      <div className="p-5 flex flex-col flex-1">
        {/* En-tête carte */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-slate-800 leading-tight truncate">
              {typeMeta.label}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">{certificate.numeroSerie}</p>
          </div>
          {/* Badge statut */}
          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ml-2 shrink-0
            ${statutMeta.bg} ${statutMeta.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${statutMeta.dot}`} />
            {statutMeta.label}
          </span>
        </div>

        {/* Infos */}
        <div className="space-y-2 mb-4 flex-1">
          {isAdmin && certificate.etudiant && (
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <FiUser size={12} className="text-slate-400 shrink-0" />
              <span className="font-medium truncate">
                {certificate.etudiant.prenom} {certificate.etudiant.nom}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <FiLayers size={12} className="text-slate-400 shrink-0" />
            <span className="truncate">{certificate.filiere}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <FiBook size={12} className="text-slate-400 shrink-0" />
            <span>{certificate.niveau}</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-500">{certificate.anneeUniversitaire}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FiCalendar size={12} className="text-slate-400 shrink-0" />
            <span>Demandé le {formatDate(certificate.createdAt)}</span>
          </div>
          {certificate.dateGeneration && (
            <div className="flex items-center gap-2 text-xs text-emerald-600">
              <FiCheckCircle size={12} className="shrink-0" />
              <span>Généré le {formatDate(certificate.dateGeneration)}</span>
            </div>
          )}
        </div>

        {/* Raison (tronquée) */}
        <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2 mb-4 line-clamp-2 leading-relaxed">
          {certificate.raison}
        </p>

        {/* Commentaire agent */}
        {certificate.commentaireAgent && (
          <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
            <span className="font-semibold">Note : </span>{certificate.commentaireAgent}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 flex-wrap mt-auto pt-2 border-t border-slate-100">
          <button onClick={() => onView(certificate)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600
              bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
            <FiEye size={13} />
            Détails
          </button>

          {canDownload && (
            <button onClick={() => onDownload(certificate)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white
                bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm">
              <FiDownload size={13} />
              Télécharger
            </button>
          )}

          {canGenerate && (
            <button onClick={() => onGenerate(certificate)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white
                bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm">
              <FiZap size={13} />
              Générer PDF
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CertificateCard;
