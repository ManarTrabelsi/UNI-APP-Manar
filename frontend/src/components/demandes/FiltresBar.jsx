import React from 'react';
import { FiSearch } from 'react-icons/fi';
import Select from '../ui/Select';
import { STATUTS_OPTIONS, TYPES_DEMANDE } from '../../utils/constants';

const TYPES_OPTIONS = [{ value: '', label: 'Tous les types' }, ...TYPES_DEMANDE];

const FiltresBar = ({ filtres, onChange, showSearch = false }) => (
  <div
    className="flex flex-wrap items-end gap-3 mb-6 pb-6"
    style={{ borderBottom: '1px solid #EDE9E4' }}
  >
    {showSearch && (
      <div className="relative flex-1 min-w-[200px]">
        <FiSearch className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-issatso-muted" />
        <input
          type="text"
          placeholder="Rechercher un étudiant..."
          value={filtres.search || ''}
          onChange={e => onChange({ ...filtres, search: e.target.value })}
          className="input-field pl-5"
        />
      </div>
    )}
    <div className="w-44">
      <Select
        options={STATUTS_OPTIONS}
        value={filtres.statut || ''}
        onChange={e => onChange({ ...filtres, statut: e.target.value })}
      />
    </div>
    <div className="w-52">
      <Select
        options={TYPES_OPTIONS}
        value={filtres.type || ''}
        onChange={e => onChange({ ...filtres, type: e.target.value })}
      />
    </div>
  </div>
);

export default FiltresBar;