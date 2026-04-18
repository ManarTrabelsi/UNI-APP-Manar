import React from 'react';
import { FiCalendar, FiClock, FiEye, FiTag, FiMoreVertical } from 'react-icons/fi';
import { formatDate } from '../../utils/helpers';
import Badge from '../ui/Badge';

const ActualiteCard = ({ actualite, isAdmin, onEdit, onDelete, onToggleVisible }) => {
  const { titre, contenu, categorie, createdAt, auteur, visible, dateExpiration } = actualite;

  return (
    <div className={`group relative bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-500 overflow-hidden ${!visible ? 'opacity-75' : ''}`}>
      
      {/* Barre de catégorie & Actions */}
      <div className="p-5 flex justify-between items-start">
        <div className="flex items-center gap-2">
           <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
              <FiTag size={14} />
           </div>
           <Badge type="categorie" value={categorie} className="uppercase tracking-widest text-[9px] font-black" />
        </div>

        {isAdmin && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => onToggleVisible(actualite._id)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400" title="Visibilité">
              <FiEye size={14} className={visible ? 'text-blue-500' : ''} />
            </button>
            <button onClick={() => onDelete(actualite._id)} className="p-2 hover:bg-red-50 rounded-lg text-red-400" title="Supprimer">
              <FiMoreVertical size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="px-6 pb-6 space-y-3">
        <h3 className="text-lg font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
          {titre}
        </h3>
        <p className="text-sm text-slate-500 line-clamp-3 font-medium leading-relaxed italic">
          "{contenu}"
        </p>
      </div>

      {/* Footer Info */}
      <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
            <FiCalendar size={12} />
            {formatDate(createdAt)}
          </div>
          {dateExpiration && (
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-red-400 uppercase tracking-tighter">
              <FiClock size={12} />
              Expire bientôt
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 text-[10px] font-black text-slate-900">
          <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-[8px]">
            {auteur?.prenom[0]}
          </div>
          {auteur?.prenom}
        </div>
      </div>
    </div>
  );
};

export default ActualiteCard;