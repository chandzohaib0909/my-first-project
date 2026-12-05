import { Mail, MailOpen, Trash2 } from 'lucide-react';
import { api } from '../../api/client.js';
import { useFetch, usePageTitle } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorState, PageLoader } from '../../components/ui.jsx';
import { formatDateTime } from '../../utils/format.js';

export default function Messages() {
  usePageTitle('Admin · Messages');
  const toast = useToast();
  const { data, loading, error, refetch } = useFetch('/admin/messages');

  const act = async (fn) => {
    try { await fn(); refetch(); } catch (e) { toast.error(e.message); }
  };

  if (loading && !data) return <PageLoader />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div><h1 className="font-serif text-4xl">Messages</h1><p className="text-sm text-obsidian-800/60">Inquiries from the contact form.</p></div>
      {data.messages.length === 0 ? <p className="card p-10 text-center text-sm text-obsidian-800/60">No messages yet.</p> : (
        <ul className="space-y-3">
          {data.messages.map((m) => (
            <li key={m._id} className={`card p-5 ${m.read ? 'opacity-70' : 'border-gold-500/40'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{m.subject || 'No subject'} {!m.read && <span className="badge ml-2 bg-gold-500 text-obsidian-900">New</span>}</p>
                  <p className="text-xs text-obsidian-800/60">{m.name} · <a href={`mailto:${m.email}`} className="underline hover:text-gold-600">{m.email}</a> · {formatDateTime(m.createdAt)}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => act(() => api.put(`/admin/messages/${m._id}/read`))} className="p-2 hover:text-gold-600" aria-label={m.read ? 'Mark unread' : 'Mark read'}>{m.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}</button>
                  <button onClick={() => window.confirm('Delete this message?') && act(() => api.del(`/admin/messages/${m._id}`))} className="p-2 hover:text-red-600" aria-label="Delete message"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm font-light leading-relaxed">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
