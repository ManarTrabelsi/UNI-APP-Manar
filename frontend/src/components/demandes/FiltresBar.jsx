import React from 'react';
import { FiSearch, FiFilter } from 'react-icons/fi';
import Select from '../ui/Select';
import { STATUTS_OPTIONS, TYPES_DEMANDE } from '../../utils/constants';

const TYPES_OPTIONS = [{ value: '', label: 'Tous les types' }, ...TYPES_DEMANDE];

const FiltresBar = ({ filtres, onChange, showSearch = false }) => (
  <div className="flex flex-wrap items-center gap-4 mb-8 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
    
    {/* Icône de filtre pour le look "Dashboard" */}
    <div className="hidden lg:flex items-center justify-center w-10 h-10 rounded-xl bg-slate-50 text-slate-400 border border-slate-100">
      <FiFilter size={18} />
    </div>

    {showSearch && (
      <div className="relative flex-1 min-w-[240px] group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <FiSearch className="text-slate-400 group-focus-within:text-blue-500 transition-colors" size={16} />
        </div>
        <input 
          type="text" 
          placeholder="Rechercher par nom ou CIN..." 
          value={filtres.search || ''}
          onChange={e => onChange({ ...filtres, search: e.target.value })} 
          className="
            w-full h-11 pl-11 pr-4 bg-slate-50 border-none rounded-xl text-sm font-medium
            placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/10 
            transition-all duration-200 outline-none
          " 
        />
      </div>
    )}

    <div className="flex items-center gap-3 w-full lg:w-auto">
      <div className="w-full lg:w-48">
        <Select 
          options={STATUTS_OPTIONS} 
          value={filtres.statut || ''} 
          onChange={e => onChange({ ...filtres, statut: e.target.value })} 
          className="!bg-slate-50 !border-none h-11"
        />
      </div>
      
      <div className="w-full lg:w-56">
        <Select 
          options={TYPES_OPTIONS} 
          value={filtres.type || ''} 
          onChange={e => onChange({ ...filtres, type: e.target.value })} 
          className="!bg-slate-50 !border-none h-11"
        />
      </div>
    </div>
  </div>
);

export default FiltresBar;