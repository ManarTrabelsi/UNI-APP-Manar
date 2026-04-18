import React from 'react';
import { labelStatut, labelRole, labelType } from '../../utils/helpers';

const Badge = ({ type = 'statut', value }) => {
  const label = type === 'statut' ? labelStatut(value) : type === 'role' ? labelRole(value) : labelType(value);
  
  return (
    <span className={`badge-${value} inline-flex items-center font-bold px-3 py-1 rounded-full text-[10px] tracking-wider border shadow-sm`}>
      {label}
    </span>
  );
};

export default Badge;