import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FiUserX, FiUserCheck, FiTrash2, FiSearch } from 'react-icons/fi';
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
  const [users,      setUsers]      = useState([]);
  const [total,      setTotal]      = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading,    setLoading]    = useState(false);
  const [search,     setSearch]     = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const searchDebounce = useDebounce(search);
  const { page, nextPage, prevPage, goToPage, resetPage } = usePagination();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersService.tous({
        search: searchDebounce, role: roleFilter, page, limit: 12,
      });
      setUsers(data.users);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      toast.error('Erreur chargement');
    } finally {
      setLoading(false);
    }
  }, [searchDebounce, roleFilter, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleActif = async (id) => {
    try {
      await usersService.toggleActif(id);
      toast.success('Statut mis à jour');
      fetchUsers();
    } catch (err) { toast.error(err?.response?.data?.message || 'Erreur'); }
  };

  const handleSupprimer = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      await usersService.supprimer(id);
      toast.success('Utilisateur supprimé');
      fetchUsers();
    } catch (err) { toast.error(err?.response?.data?.message || 'Erreur'); }
  };

  return (
    <div className="p-8" style={{ background: '#F0EDE8', minHeight: '100vh' }}>
      <PageHeader
        title="Utilisateurs"
        subtitle={`${total} membre${total > 1 ? 's' : ''} enregistré${total > 1 ? 's' : ''}`}
      />

      {/* ── Filters ── */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <FiSearch
            className="absolute left-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-issatso-muted"
          />
          <input
            type="text"
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={e => { setSearch(e.target.value); resetPage(); }}
            className="input-field pl-5"
          />
        </div>
        <div className="w-48">
          <Select
            options={ROLES_OPTIONS}
            value={roleFilter}
            onChange={e => { setRoleFilter(e.target.value); resetPage(); }}
          />
        </div>
      </div>

      {loading && <Spinner />}
      {!loading && users.length === 0 && (
        <EmptyState title="Aucun utilisateur" description="Aucun utilisateur ne correspond à la recherche." />
      )}

      {!loading && users.length > 0 && (
        <div className="bg-white" style={{ border: '1px solid #EDE9E4' }}>

          {/* Table header */}
          <div
            className="grid gap-0 text-[10px] font-semibold uppercase tracking-[1px] text-issatso-muted"
            style={{
              gridTemplateColumns: '2fr 1fr 1fr 1fr 100px',
              borderBottom: '2px solid #EDE9E4',
              padding: '12px 24px',
            }}
          >
            <span>Utilisateur</span>
            <span>Rôle</span>
            <span>Statut</span>
            <span>Inscrit le</span>
            <span className="text-right">Actions</span>
          </div>

          {/* Rows */}
          {users.map((u) => (
            <div
              key={u._id}
              className="grid items-center transition-colors"
              style={{
                gridTemplateColumns: '2fr 1fr 1fr 1fr 100px',
                padding: '14px 24px',
                borderBottom: '1px solid #F5F2EF',
                cursor: 'default',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#FAFAF8'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* User */}
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 flex items-center justify-center text-[10px] font-bold shrink-0"
                  style={{
                    background: '#EBF3FB',
                    color: '#1B2D42',
                    border: '1px solid #C7DFEF',
                  }}
                >
                  {getInitiales(u.nom, u.prenom)}
                </div>
                <div>
                  <p className="text-xs font-medium text-issatso-navy">{u.prenom} {u.nom}</p>
                  <p className="text-[10px] text-issatso-muted">{u.email}</p>
                </div>
              </div>

              {/* Role */}
              <div><Badge type="role" value={u.role} /></div>

              {/* Status */}
              <div>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5"
                  style={{
                    background: u.actif ? '#F0FDF4' : '#F5F2EF',
                    color:      u.actif ? '#16A34A' : '#8A9BA8',
                    borderLeft: `2px solid ${u.actif ? '#16A34A' : '#C8C2BA'}`,
                  }}
                >
                  {u.actif ? 'Actif' : 'Inactif'}
                </span>
              </div>

              {/* Date */}
              <p className="text-[11px] text-issatso-muted">{formatDate(u.createdAt)}</p>

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => handleToggleActif(u._id)}
                  title={u.actif ? 'Désactiver' : 'Activer'}
                  className="p-2 transition-colors"
                  style={{
                    color:      u.actif ? '#D97706' : '#16A34A',
                    background: 'none',
                    border:     'none',
                    cursor:     'pointer',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = u.actif ? '#FFFBEB' : '#F0FDF4'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  {u.actif
                    ? <FiUserX className="w-3.5 h-3.5" />
                    : <FiUserCheck className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => handleSupprimer(u._id)}
                  title="Supprimer"
                  className="p-2 transition-colors"
                  style={{ color: '#DC2626', background: 'none', border: 'none', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
                  onMouseLeave={e => e.currentTarget.style.background = 'none'}
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Pagination */}
          <div className="px-6" style={{ borderTop: '1px solid #EDE9E4' }}>
            <Pagination
              page={page} totalPages={totalPages} total={total} limit={12}
              onPrev={prevPage} onNext={nextPage} onPage={goToPage}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;