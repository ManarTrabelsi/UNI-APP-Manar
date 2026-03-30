import React from 'react';
import { FiSearch } from 'react-icons/fi';
import Select from '../ui/Select';
import { STATUTS_OPTIONS, TYPES_DEMANDE } from '../../utils/constants';

const TYPES_OPTIONS = [{ value: '', label: 'Tous les types' }, ...TYPES_DEMANDE];

const FiltresBar = ({ filtres, onChange, showSearch = false }) => (
  <div className="flex flex-wrap items-end gap-3 mb-6">
    {showSearch && (
      <div className="relative flex-1 min-w-48">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
        <input type="text" placeholder="Rechercher un étudiant..." value={filtres.search || ''}
          onChange={(e) => onChange({ ...filtres, search: e.target.value })}
          className="input-field pl-9" />
      </div>
    )}
    <div className="w-44">
      <Select options={STATUTS_OPTIONS} value={filtres.statut || ''}
        onChange={(e) => onChange({ ...filtres, statut: e.target.value })} />
    </div>
    <div className="w-52">
      <Select options={TYPES_OPTIONS} value={filtres.type || ''}
        onChange={(e) => onChange({ ...filtres, type: e.target.value })} />
    </div>
  </div>
);

export default FiltresBar;