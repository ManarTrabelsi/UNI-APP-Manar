import React from 'react';
import { labelStatut, labelRole, labelType } from '../../utils/helpers';

const Badge = ({ type = 'statut', value }) => {
  const label =
    type === 'statut' ? labelStatut(value)
    : type === 'role' ? labelRole(value)
    : labelType(value);

  return (
    <span className={`badge-${value}`}>
      {label}
    </span>
  );
};

export default Badge;