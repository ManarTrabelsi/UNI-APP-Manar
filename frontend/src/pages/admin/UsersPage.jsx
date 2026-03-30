import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FiUserX, FiUserCheck, FiTrash2, FiSearch } from 'react-icons/fi';
import { usersService } from '../../services/users.service';
import useDebounce from '../../hooks/useDebounce';
import usePagination from '../../hooks/usePagination';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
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
      const { data } = await usersService.tous({ search: searchDebounce, role: roleFilter, page, limit: 12 });
      setUsers(data.users);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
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
    <div className="p-8">
      <PageHeader title="Gestion des utilisateurs" subtitle={`${total} utilisateur${total > 1 ? 's' : ''} au total`} />

      {/* Filtres */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
          <input type="text" placeholder="Rechercher..." value={search}
            onChange={(e) => { setSearch(e.target.value); resetPage(); }}
            className="input-field pl-9" />
        </div>
        <div className="w-44">
          <Select options={ROLES_OPTIONS} value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); resetPage(); }} />
        </div>
      </div>

      {loading && <Spinner />}
      {!loading && users.length === 0 && <EmptyState title="Aucun utilisateur" />}

      {!loading && users.length > 0 && (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-secondary-50 border-b border-secondary-100">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-secondary-600">Utilisateur</th>
                <th className="text-left px-4 py-3 font-medium text-secondary-600">Rôle</th>
                <th className="text-left px-4 py-3 font-medium text-secondary-600">Statut</th>
                <th className="text-left px-4 py-3 font-medium text-secondary-600">Inscrit le</th>
                <th className="text-right px-6 py-3 font-medium text-secondary-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-50">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-secondary-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0">
                        {getInitiales(u.nom, u.prenom)}
                      </div>
                      <div>
                        <p className="font-medium text-secondary-900">{u.prenom} {u.nom}</p>
                        <p className="text-xs text-secondary-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4"><Badge type="role" value={u.role} /></td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${u.actif ? 'bg-green-100 text-green-700' : 'bg-secondary-100 text-secondary-500'}`}>
                      {u.actif ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-secondary-500">{formatDate(u.createdAt)}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleToggleActif(u._id)} title={u.actif ? 'Désactiver' : 'Activer'}
                        className={`p-1.5 rounded-lg transition-colors ${u.actif ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`}>
                        {u.actif ? <FiUserX className="w-4 h-4" /> : <FiUserCheck className="w-4 h-4" />}
                      </button>
                      <button onClick={() => handleSupprimer(u._id)} title="Supprimer"
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-6">
            <Pagination page={page} totalPages={totalPages} total={total} limit={12}
              onPrev={prevPage} onNext={nextPage} onPage={goToPage} />
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersPage;