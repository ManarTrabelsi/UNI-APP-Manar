export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric' }).format(new Date(dateStr));
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' }).format(new Date(dateStr));
};

export const labelStatut = (s) => ({ en_attente:'En attente', en_cours:'En cours', traitee:'Traitée', refusee:'Refusée' }[s] || s);
export const labelType   = (t) => ({ attestation_inscription:"Attestation d'inscription", releve_notes:'Relevé de notes', reclamation:'Réclamation', autre:'Autre' }[t] || t);
export const labelRole   = (r) => ({ etudiant:'Étudiant', enseignant:'Enseignant', agent_scolarite:'Agent scolarité', admin:'Administrateur' }[r] || r);

export const getInitiales = (nom = '', prenom = '') =>
  `${nom.charAt(0)}${prenom.charAt(0)}`.toUpperCase();

export const extractError = (err) =>
  err?.response?.data?.message || err?.response?.data?.erreurs?.[0]?.msg || 'Une erreur est survenue';