import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
  FiSearch, FiFilter, FiDownload, FiFileText,
  FiClock, FiCheckCircle, FiXCircle, FiZap,
  FiRefreshCw, FiX, FiEye, FiUser, FiBarChart2
} from 'react-icons/fi';
import {
  getTousLesCertificats, genererCertificat,
  telechargerCertificat, changerStatutCertificat,
  getStatistiquesCertificats,
} from '../services/certificateService';
import CertificateCard from '../components/certificates/CertificateCard';
import Modal from '../components/ui/Modal';
import Spinner from '../components/ui/Spinner';
import Pagination from '../components/ui/Pagination';

const TYPES_LABEL = {
  attestation_inscription: "Attestation d'inscription",
  attestation_scolarite:   'Attestation de scolarité',
  attestation_presence:    'Attestation de présence',
  releve_notes:            'Relevé de notes',
  attestation_reussite:    'Attestation de réussite',
  certificat_diplome:      'Certificat de diplôme',
  autre:                   'Autre',
};

const STATUTS = [
  { value: 'en_attente', label: 'En attente',  color: 'text-amber-700   bg-amber-50   border-amber-200'   },
  { value: 'en_cours',   label: 'En cours',    color: 'text-blue-700    bg-blue-50    border-blue-200'    },
  { value: 'genere',     label: 'Généré',      color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { value: 'telecharge', label: 'Téléchargé',  color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { value: 'archive',    label: 'Archivé',     color: 'text-slate-600   bg-slate-100  border-slate-200'   },
  { value: 'refuse',     label: 'Refusé',      color: 'text-red-700     bg-red-50     border-red-200'     },
];

const KPI = ({ icon: Icon, label, value, sub, color }) => (
  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
      <Icon size={22} />
    </div>
    <div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const GestionCertificats = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [selected, setSelected]         = useState(null);
  const [showDetails, setShowDetails]   = useState(false);
  const [showStatut, setShowStatut]     = useState(false);
  const [stats, setStats]               = useState(null);
  const [search, setSearch]             = useState('');
  const [filters, setFilters]           = useState({ statut: '', type: '' });
  const [statutForm, setStatutForm]     = useState({ statut: '', commentaire: '' });
  const [pagination, setPagination]     = useState({ page: 1, limit: 12, total: 0, pages: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: pagination.limit, search, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await getTousLesCertificats(params);
      setCertificates(res.certificates);
      setPagination(res.pagination);
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, search]);

  const loadStats = useCallback(async () => {
    try {
      const res = await getStatistiquesCertificats();
      setStats(res.statistiques);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadStats(); }, [loadStats]);

  const handleGenerate = async (cert) => {
    if (!window.confirm(`Générer le certificat pour ${cert.etudiant?.prenom} ${cert.etudiant?.nom} ?`)) return;
    try {
      toast.info('Génération en cours…');
      const res = await genererCertificat(cert._id);
      toast.success(res.message || 'Certificat généré !');
      load(); loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la génération');
    }
  };

  const handleDownload = async (cert) => {
    try {
      toast.info('Téléchargement en cours…');
      const blob = await telechargerCertificat(cert._id);
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `certificat_${cert.numeroSerie}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success('Téléchargé !');
      load();
    } catch {
      toast.error('Erreur lors du téléchargement');
    }
  };

  const handleView = (cert) => { setSelected(cert); setShowDetails(true); };

  const openStatutModal = (cert) => {
    setSelected(cert);
    setStatutForm({ statut: cert.statut, commentaire: cert.commentaireAgent || '' });
    setShowStatut(true);
  };

  const handleChangeStatut = async (e) => {
    e.preventDefault();
    try {
      await changerStatutCertificat(selected._id, statutForm);
      toast.success('Statut mis à jour');
      setShowStatut(false);
      load(); loadStats();
    } catch {
      toast.error('Erreur lors du changement de statut');
    }
  };

  const resetFilters = () => {
    setFilters({ statut: '', type: '' });
    setSearch('');
    setPagination(p => ({ ...p, page: 1 }));
  };

  const sp = stats?.global?.parStatut || {};

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* ── En-tête ── */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <FiBarChart2 className="text-blue-600" size={24} />
              Gestion des Certificats
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Traitez et générez les demandes de certificats des étudiants
            </p>
          </div>
          <button onClick={() => { load(); loadStats(); }}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600
              bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors shadow-sm">
            <FiRefreshCw size={15} />
            Actualiser
          </button>
        </div>

        {/* ── KPIs ── */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <KPI icon={FiFileText}    label="Total demandes"  value={stats.global.total}       color="bg-blue-50 text-blue-600" />
            <KPI icon={FiClock}       label="En attente"      value={sp.en_attente || 0}        color="bg-amber-50 text-amber-600" />
            <KPI icon={FiCheckCircle} label="Générés"         value={(sp.genere || 0) + (sp.telecharge || 0)} color="bg-emerald-50 text-emerald-600" />
            <KPI icon={FiXCircle}     label="Refusés"         value={sp.refuse || 0}            color="bg-red-50 text-red-600" />
          </div>
        )}

        {/* ── Recherche + Filtres ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-6">
          <div className="flex flex-wrap gap-3 items-end">
            {/* Recherche */}
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Rechercher un étudiant</label>
              <form onSubmit={e => { e.preventDefault(); setPagination(p => ({ ...p, page: 1 })); load(); }}
                className="flex gap-2">
                <div className="relative flex-1">
                  <FiSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Nom, prénom ou email…"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg
                      focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all" />
                </div>
                <button type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
                  Chercher
                </button>
              </form>
            </div>

            {/* Type */}
            <div className="min-w-[180px]">
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Type</label>
              <select value={filters.type}
                onChange={e => { setFilters(f => ({ ...f, type: e.target.value })); setPagination(p => ({ ...p, page: 1 })); }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white
                  focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all">
                <option value="">Tous les types</option>
                {Object.entries(TYPES_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>

            {/* Statut */}
            <div className="min-w-[160px]">
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Statut</label>
              <select value={filters.statut}
                onChange={e => { setFilters(f => ({ ...f, statut: e.target.value })); setPagination(p => ({ ...p, page: 1 })); }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white
                  focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all">
                <option value="">Tous les statuts</option>
                {STATUTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            <button onClick={resetFilters}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-500 hover:text-slate-700
                bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
              <FiX size={14} />
              Réinitialiser
            </button>
          </div>
        </div>

        {/* ── Résultats ── */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Spinner size="lg" />
          </div>
        ) : certificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
              <FiFileText size={28} className="text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Aucun résultat</h3>
            <p className="text-sm text-slate-500">Aucune demande ne correspond à vos critères.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-4">
              {pagination.total} demande{pagination.total > 1 ? 's' : ''} trouvée{pagination.total > 1 ? 's' : ''}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
              {certificates.map(cert => (
                <CertificateCard
                  key={cert._id}
                  certificate={cert}
                  onView={handleView}
                  onDownload={handleDownload}
                  onGenerate={handleGenerate}
                  isAdmin={true}
                />
              ))}
            </div>
            {pagination.pages > 1 && (
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.pages}
                onPageChange={page => setPagination(p => ({ ...p, page }))}
              />
            )}
          </>
        )}
      </div>

      {/* ── Modal détails ── */}
      <Modal isOpen={showDetails} onClose={() => setShowDetails(false)} title="Détails de la demande" size="lg">
        {selected && (
          <div className="space-y-5">
            {/* Étudiant */}
            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <FiUser size={18} className="text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">
                  {selected.etudiant?.prenom} {selected.etudiant?.nom}
                </p>
                <p className="text-xs text-slate-500">{selected.etudiant?.email}</p>
              </div>
            </div>

            {/* Infos */}
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Numéro de série', selected.numeroSerie],
                ['Type', TYPES_LABEL[selected.type] || selected.type],
                ['Filière', selected.filiere],
                ['Niveau', selected.niveau],
                ['Année', selected.anneeUniversitaire],
                ['Téléchargements', selected.nombreTelecharges || 0],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">{k}</p>
                  <p className="text-sm text-slate-800 font-medium">{v}</p>
                </div>
              ))}
              <div className="col-span-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Raison</p>
                <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3">{selected.raison}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <button onClick={() => { setShowDetails(false); openStatutModal(selected); }}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700
                  bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                Changer le statut
              </button>
              {selected.fichierPDF && (
                <button onClick={() => handleDownload(selected)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white
                    bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                  <FiDownload size={15} />
                  Télécharger PDF
                </button>
              )}
              {['en_attente','en_cours'].includes(selected.statut) && !selected.fichierPDF && (
                <button onClick={() => { setShowDetails(false); handleGenerate(selected); }}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white
                    bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors">
                  <FiZap size={15} />
                  Générer PDF
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* ── Modal changement statut ── */}
      <Modal isOpen={showStatut} onClose={() => setShowStatut(false)} title="Changer le statut">
        <form onSubmit={handleChangeStatut} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nouveau statut</label>
            <div className="grid grid-cols-2 gap-2">
              {STATUTS.map(s => (
                <button key={s.value} type="button"
                  onClick={() => setStatutForm(f => ({ ...f, statut: s.value }))}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all
                    ${statutForm.statut === s.value
                      ? `${s.color} ring-2 ring-offset-1 ring-current`
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Commentaire <span className="text-slate-400 font-normal">(optionnel)</span>
            </label>
            <textarea value={statutForm.commentaire}
              onChange={e => setStatutForm(f => ({ ...f, commentaire: e.target.value }))}
              placeholder="Ajoutez un commentaire pour l'étudiant…"
              rows={3}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg
                focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all resize-none" />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowStatut(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 transition-colors">
              Annuler
            </button>
            <button type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default GestionCertificats;
