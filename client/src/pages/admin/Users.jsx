import { api } from '../../api/client.js';
import { useFetch, usePageTitle } from '../../hooks/useApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorState, PageLoader } from '../../components/ui.jsx';
import { formatDate } from '../../utils/format.js';

export default function Users() {
  usePageTitle('Admin · Customers');
  const { user: me } = useAuth();
  const toast = useToast();
  const { data, loading, error, refetch } = useFetch('/admin/users');

  const setRole = async (u, role) => {
    if (!window.confirm(`Make ${u.name} ${role === 'admin' ? 'an administrator' : 'a regular customer'}?`)) return;
    try { await api.put(`/admin/users/${u._id}/role`, { role }); toast.success('Role updated'); refetch(); } catch (e) { toast.error(e.message); }
  };

  if (loading && !data) return <PageLoader />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div><h1 className="font-serif text-4xl">Customers</h1><p className="text-sm text-obsidian-800/60">{data.users.length} accounts</p></div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-cream-100 text-xs uppercase tracking-widest text-obsidian-800/60"><tr><th className="p-4">Name</th><th>Email</th><th>Joined</th><th>Role</th><th className="pr-4 text-right">Action</th></tr></thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u._id} className="border-t border-obsidian-900/10">
                <td className="p-4 font-medium">{u.name}</td><td>{u.email}</td><td>{formatDate(u.createdAt)}</td>
                <td><span className={`badge ${u.role === 'admin' ? 'bg-gold-500/20 text-gold-700' : 'bg-cream-200 text-obsidian-800/70'}`}>{u.role}</span></td>
                <td className="pr-4 text-right">
                  {u._id !== me._id && <button onClick={() => setRole(u, u.role === 'admin' ? 'user' : 'admin')} className="text-xs uppercase tracking-widest text-gold-700 hover:underline">{u.role === 'admin' ? 'Revoke admin' : 'Make admin'}</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
