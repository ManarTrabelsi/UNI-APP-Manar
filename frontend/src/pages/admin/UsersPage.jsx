import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FiUserX, FiUserCheck, FiTrash2, FiSearch, FiShield, FiCalendar } from 'react-icons/fi';
import { usersService } from '../../services/users.service';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import Select from '../../components/ui/Select';
import { ROLES_OPTIONS } from '../../utils/constants';
import { formatDate, getInitiales } from '../../utils/helpers';

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const searchDebounce = useDebounce(search);
  const { page, nextPage, prevPage, goToPage, resetPage } = usePagination();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersService.tous({
        search: searchDebounce,
        role: roleFilter,
        page,
        limit: 12,
      });
      setUsers(data.users);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      toast.error('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  }, [searchDebounce, roleFilter, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleActif = async (id) => {
    try {
      await usersService.toggleActif(id);
      toast.success('Statut mis à jour');
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur');
    }
  };

  const handleSupprimer = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) return;
    try {
      await usersService.supprimer(id);
      toast.success('Utilisateur supprimé définitivement');
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] p-8 space-y-8">
      <PageHeader
        title="Gestion des Utilisateurs"
        subtitle={`${total} membre${total > 1 ? 's' : ''} enregistré${total > 1 ? 's' : ''} au total`}
      />

      {/* ── Barre de Filtres ── */}
      <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="relative flex-1 min-w-[280px]">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Rechercher par nom, email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); resetPage(); }}
            className="w-full h-11 pl-11 pr-4 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
          />
        </div>
        <div className="w-full md:w-56">
          <Select
            options={[{ value: '', label: 'Tous les rôles' }, ...ROLES_OPTIONS]}
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); resetPage(); }}
            className="!bg-slate-50 !border-none h-11"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center"><Spinner text="Chargement des membres..." /></div>
      ) : users.length === 0 ? (
        <EmptyState title="Aucun membre trouvé" description="Essayez de modifier vos critères de recherche." />
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in duration-500">
          
          {/* Header de Table */}
          <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_120px] gap-4 px-6 py-4 bg-slate-50/50 border-bottom border-slate-100">
            {['Utilisateur', 'Rôle', 'État', 'Inscription', 'Actions'].map((h) => (
              <span key={h} className="text-[10px] font-black uppercase tracking-widest text-slate-400">{h}</span>
            ))}
          </div>

          {/* Liste des utilisateurs */}
          <div className="divide-y divide-slate-50">
            {users.map((u) => (
              <div 
                key={u._id} 
                className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_120px] gap-4 items-center px-6 py-4 hover:bg-slate-50/80 transition-colors group"
              >
                {/* Utilisateur Identity */}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs border border-blue-100 shadow-sm">
                    {getInitiales(u.nom, u.prenom)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate uppercase tracking-tight">
                      {u.prenom} {u.nom}
                    </p>
                    <p className="text-[11px] text-slate-400 font-medium truncate">{u.email}</p>
                  </div>
                </div>

                {/* Role */}
                <div className="flex items-center gap-2">
                  <FiShield className="text-slate-300 hidden md:block" size={14} />
                  <Badge type="role" value={u.role} />
                </div>

                {/* Status */}
                <div>
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${
                    u.actif 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                      : 'bg-slate-100 border-slate-200 text-slate-400'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${u.actif ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                    {u.actif ? 'Actif' : 'Inactif'}
                  </div>
                </div>

                {/* Date */}
                <div className="flex items-center gap-2 text-slate-500">
                  <FiCalendar size={14} className="opacity-40" />
                  <span className="text-[11px] font-medium">{formatDate(u.createdAt)}</span>
                </div>

                {/* Actions */}
                <div className="flex justify-end items-center gap-1">
                  <button
                    onClick={() => handleToggleActif(u._id)}
                    className={`p-2 rounded-lg transition-all ${
                      u.actif 
                        ? 'text-amber-500 hover:bg-amber-50' 
                        : 'text-emerald-500 hover:bg-emerald-50'
                    }`}
                    title={u.actif ? 'Désactiver le compte' : 'Réactiver le compte'}
                  >
                    {u.actif ? <FiUserX size={18} /> : <FiUserCheck size={18} />}
                  </button>
                  <button
                    onClick={() => handleSupprimer(u._id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Supprimer définitivement"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer / Pagination */}
          <div className="bg-slate-50/30 px-6 py-2 border-t border-slate-100">
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              limit={12}
              onPrev={prevPage}
              onNext={nextPage}
              onPage={goToPage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;