export const ROLES = {
  ETUDIANT:       'etudiant',
  ENSEIGNANT:     'enseignant',
  AGENT:          'agent_scolarite',
  ADMIN:          'admin',
};

export const STATUTS_DEMANDE = {
  EN_ATTENTE: 'en_attente',
  EN_COURS:   'en_cours',
  TRAITEE:    'traitee',
  REFUSEE:    'refusee',
};

export const TYPES_DEMANDE = [
  { value: 'attestation_inscription', label: 'Attestation d\'inscription' },
  { value: 'releve_notes',            label: 'Relevé de notes' },
  { value: 'reclamation',             label: 'Réclamation' },
  { value: 'autre',                   label: 'Autre' },
];

export const STATUTS_OPTIONS = [
  { value: '',           label: 'Tous les statuts' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'en_cours',   label: 'En cours' },
  { value: 'traitee',    label: 'Traitée' },
  { value: 'refusee',    label: 'Refusée' },
];

export const ROLES_OPTIONS = [
  { value: '',                label: 'Tous les rôles' },
  { value: 'etudiant',        label: 'Étudiant' },
  { value: 'enseignant',      label: 'Enseignant' },
  { value: 'agent_scolarite', label: 'Agent scolarité' },
  { value: 'admin',           label: 'Administrateur' },
];