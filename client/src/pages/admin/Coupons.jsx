import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client.js';
import { useFetch, usePageTitle } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorState, Field, Modal, PageLoader } from '../../components/ui.jsx';
import { formatDate } from '../../utils/format.js';

const EMPTY = { code: '', description: '', type: 'percent', value: 10, minSubtotal: 0, expiresAt: '', usageLimit: 0, active: true };

function CouponForm({ initial, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(initial ? { ...EMPTY, ...initial, expiresAt: initial.expiresAt ? initial.expiresAt.slice(0, 10) : '' } : EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const payload = {
      code: f.code, description: f.description, type: f.type, value: Number(f.value), minSubtotal: Number(f.minSubtotal),
      usageLimit: Number(f.usageLimit), active: f.active,
      expiresAt: f.expiresAt ? new Date(`${f.expiresAt}T23:59:59Z`).toISOString() : '',
    };
    try {
      if (initial) await api.put(`/admin/coupons/${initial._id}`, payload);
      else await api.post('/admin/coupons', payload);
      toast.success('Coupon saved');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial ? 'Edit coupon' : 'New coupon'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Code"><input className="field uppercase" required minLength={3} value={f.code} onChange={set('code')} /></Field>
          <Field label="Description"><input className="field" value={f.description || ''} onChange={set('description')} /></Field>
          <Field label="Type"><select className="field" value={f.type} onChange={set('type')}><option value="percent">Percentage (%)</option><option value="fixed">Fixed amount ($)</option></select></Field>
          <Field label="Value"><input className="field" type="number" min="0" step="0.01" required value={f.value} onChange={set('value')} /></Field>
          <Field label="Minimum subtotal ($)"><input className="field" type="number" min="0" value={f.minSubtotal} onChange={set('minSubtotal')} /></Field>
          <Field label="Usage limit" hint="0 = unlimited"><input className="field" type="number" min="0" value={f.usageLimit} onChange={set('usageLimit')} /></Field>
          <Field label="Expires on" hint="Optional"><input className="field" type="date" value={f.expiresAt} onChange={set('expiresAt')} /></Field>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-gold-600" checked={f.active} onChange={set('active')} /> Active</label>
        <div className="flex justify-end gap-3 border-t border-obsidian-900/10 pt-4"><button type="button" onClick={onClose} className="btn-outline btn-sm">Cancel</button><button disabled={busy} className="btn-dark btn-sm">{busy ? 'Saving…' : 'Save coupon'}</button></div>
      </form>
    </Modal>
  );
}

export default function Coupons() {
  usePageTitle('Admin · Coupons');
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const { data, loading, error, refetch } = useFetch('/admin/coupons');

  const remove = async (c) => {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    try { await api.del(`/admin/coupons/${c._id}`); refetch(); } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between"><div><h1 className="font-serif text-4xl">Coupons</h1><p className="text-sm text-obsidian-800/60">Discount codes for your customers.</p></div><button onClick={() => setEditing('new')} className="btn-dark btn-sm"><Plus className="h-4 w-4" /> New</button></div>
      {error ? <ErrorState message={error.message} onRetry={refetch} /> : loading && !data ? <PageLoader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-cream-100 text-xs uppercase tracking-widest text-obsidian-800/60"><tr><th className="p-4">Code</th><th>Discount</th><th>Min spend</th><th>Used</th><th>Expires</th><th>Status</th><th className="pr-4 text-right">Actions</th></tr></thead>
            <tbody>
              {data.coupons.map((c) => (
                <tr key={c._id} className="border-t border-obsidian-900/10">
                  <td className="p-4 font-medium tracking-wider">{c.code}<p className="text-xs font-normal tracking-normal text-obsidian-800/50">{c.description}</p></td>
                  <td>{c.type === 'percent' ? `${c.value}%` : `$${c.value}`}</td>
                  <td>{c.minSubtotal ? `$${c.minSubtotal}` : '—'}</td>
                  <td>{c.used}{c.usageLimit ? ` / ${c.usageLimit}` : ''}</td>
                  <td>{c.expiresAt ? formatDate(c.expiresAt) : 'Never'}</td>
                  <td><span className={`badge ${c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-cream-200 text-obsidian-800/60'}`}>{c.active ? 'Active' : 'Off'}</span></td>
                  <td className="pr-4 text-right"><button onClick={() => setEditing(c)} className="p-2 hover:text-gold-600" aria-label={`Edit ${c.code}`}><Pencil className="h-4 w-4" /></button><button onClick={() => remove(c)} className="p-2 hover:text-red-600" aria-label={`Delete ${c.code}`}><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
              {data.coupons.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-obsidian-800/50">No coupons yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {editing && <CouponForm initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refetch(); }} />}
    </div>
  );
}
