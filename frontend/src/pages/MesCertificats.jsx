import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
  FiPlus, FiFilter, FiFileText, FiDownload,
  FiClock, FiCheckCircle, FiX, FiRefreshCw
} from 'react-icons/fi';
import { getMesCertificats, telechargerCertificat } from '../services/certificateService';
import DemandeForm from '../components/certificates/DemandeForm';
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

const StatBadge = ({ label, value, color }) => (
  <div className={`flex flex-col items-center justify-center px-5 py-3 rounded-xl ${color}`}>
    <span className="text-2xl font-bold">{value}</span>
    <span className="text-xs font-medium mt-0.5 opacity-80">{label}</span>
  </div>
);

const MesCertificats = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showForm, setShowForm]         = useState(false);
  const [selected, setSelected]         = useState(null);
  const [showDetails, setShowDetails]   = useState(false);
  const [filters, setFilters]           = useState({ statut: '', type: '' });
  const [pagination, setPagination]     = useState({ page: 1, limit: 9, total: 0, pages: 0 });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: pagination.page, limit: pagination.limit, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await getMesCertificats(params);
      setCertificates(res.certificates);
      setPagination(res.pagination);
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page]);

  useEffect(() => { load(); }, [load]);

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
      toast.success('Certificat téléchargé !');
      load();
    } catch {
      toast.error('Erreur lors du téléchargement');
    }
  };

  const handleView = (cert) => { setSelected(cert); setShowDetails(true); };

  const resetFilters = () => {
    setFilters({ statut: '', type: '' });
    setPagination(p => ({ ...p, page: 1 }));
  };

  // Stats rapides
  const stats = {
    total:     certificates.length,
    attente:   certificates.filter(c => c.statut === 'en_attente').length,
    generes:   certificates.filter(c => ['genere','telecharge'].includes(c.statut)).length,
    refuses:   certificates.filter(c => c.statut === 'refuse').length,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* ── En-tête ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <FiFileText className="text-blue-600" size={24} />
              Mes Certificats
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Suivez et téléchargez vos attestations universitaires
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700
              text-white text-sm font-semibold rounded-xl transition-colors shadow-sm">
            <FiPlus size={18} />
            Nouvelle demande
          </button>
        </div>

        {/* ── Stats rapides ── */}
        {!loading && pagination.total > 0 && (
          <div className="flex flex-wrap gap-3 mb-6">
            <StatBadge label="Total"      value={pagination.total} color="bg-white text-slate-700 border border-slate-200 shadow-sm" />
            <StatBadge label="En attente" value={stats.attente}    color="bg-amber-50 text-amber-700" />
            <StatBadge label="Générés"    value={stats.generes}    color="bg-emerald-50 text-emerald-700" />
            <StatBadge label="Refusés"    value={stats.refuses}    color="bg-red-50 text-red-700" />
          </div>
        )}

        {/* ── Filtres ── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-6">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 mr-2">
              <FiFilter size={14} />
              Filtres
            </div>

            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs font-medium text-slate-500 mb-1">Type</label>
              <select value={filters.type}
                onChange={e => { setFilters(f => ({ ...f, type: e.target.value })); setPagination(p => ({ ...p, page: 1 })); }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white
                  focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all">
                <option value="">Tous les types</option>
                {Object.entries(TYPES_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>

            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs font-medium text-slate-500 mb-1">Statut</label>
              <select value={filters.statut}
                onChange={e => { setFilters(f => ({ ...f, statut: e.target.value })); setPagination(p => ({ ...p, page: 1 })); }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white
                  focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all">
                <option value="">Tous les statuts</option>
                <option value="en_attente">En attente</option>
                <option value="en_cours">En cours</option>
                <option value="genere">Généré</option>
                <option value="telecharge">Téléchargé</option>
                <option value="refuse">Refusé</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button onClick={resetFilters}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-500 hover:text-slate-700
                  bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                <FiX size={14} />
                Réinitialiser
              </button>
              <button onClick={load}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-blue-600 hover:text-blue-700
                  bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <FiRefreshCw size={14} />
                Actualiser
              </button>
            </div>
          </div>
        </div>

        {/* ── Contenu ── */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Spinner size="lg" />
          </div>
        ) : certificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
              <FiFileText size={28} className="text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Aucun certificat</h3>
            <p className="text-sm text-slate-500 mb-6 max-w-sm">
              Vous n'avez pas encore de demande de certificat. Commencez par en créer une.
            </p>
            <button onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700
                text-white text-sm font-semibold rounded-xl transition-colors">
              <FiPlus size={16} />
              Nouvelle demande
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
              {certificates.map(cert => (
                <CertificateCard
                  key={cert._id}
                  certificate={cert}
                  onView={handleView}
                  onDownload={handleDownload}
                  isAdmin={false}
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

      {/* ── Modal formulaire ── */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Nouvelle demande de certificat" size="lg">
        <DemandeForm onSuccess={() => { setShowForm(false); load(); }} onCancel={() => setShowForm(false)} />
      </Modal>

      {/* ── Modal détails ── */}
      <Modal isOpen={showDetails} onClose={() => setShowDetails(false)} title="Détails du certificat" size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                ['Numéro de série', selected.numeroSerie],
                ['Type', TYPES_LABEL[selected.type] || selected.type],
                ['Filière', selected.filiere],
                ['Niveau', selected.niveau],
                ['Année', selected.anneeUniversitaire],
                ['Statut', selected.statut],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">{k}</p>
                  <p className="text-sm text-slate-800 font-medium">{v}</p>
                </div>
              ))}
              <div className="col-span-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Raison</p>
                <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3">{selected.raison}</p>
              </div>
              {selected.commentaireAgent && (
                <div className="col-span-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-0.5">Commentaire agent</p>
                  <p className="text-sm text-amber-700 bg-amber-50 rounded-lg p-3">{selected.commentaireAgent}</p>
                </div>
              )}
            </div>
            {selected.qrCode && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <img src={selected.qrCode} alt="QR Code" className="w-28 h-28 rounded-lg border border-slate-200" />
                <p className="text-xs text-slate-400">Code de vérification</p>
              </div>
            )}
            {['genere','telecharge','archive'].includes(selected.statut) && (
              <button onClick={() => handleDownload(selected)}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700
                  text-white text-sm font-semibold rounded-xl transition-colors">
                <FiDownload size={16} />
                Télécharger le certificat PDF
              </button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MesCertificats;
