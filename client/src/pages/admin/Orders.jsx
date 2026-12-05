import { useState } from 'react';
import { Eye } from 'lucide-react';
import { api } from '../../api/client.js';
import { useFetch, usePageTitle } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorState, Modal, PageLoader, Pagination } from '../../components/ui.jsx';
import { formatDateTime, formatMoneyExact, STATUS_STYLES } from '../../utils/format.js';

function OrderModal({ order, onClose, onSaved }) {
  const toast = useToast();
  const [status, setStatus] = useState(order.status === 'pending' ? 'processing' : order.status);
  const [tracking, setTracking] = useState(order.trackingNumber || '');
  const [busy, setBusy] = useState(false);
  const a = order.shippingAddress;
  const locked = order.status === 'cancelled';

  const save = async () => {
    setBusy(true);
    try {
      await api.put(`/admin/orders/${order._id}`, { status, trackingNumber: tracking });
      toast.success('Order updated');
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Order ${order.orderNumber}`} onClose={onClose} wide>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-1 text-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-700">Customer</p>
          <p>{order.user?.name}</p><p className="text-obsidian-800/60">{order.email || order.user?.email}</p>
          <p className="pt-3 text-xs font-semibold uppercase tracking-widest text-gold-700">Ship to</p>
          <p className="leading-relaxed text-obsidian-800/80">{a.fullName}<br />{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}{a.state && `, ${a.state}`} {a.postalCode}<br />{a.country}{a.phone && <><br />{a.phone}</>}</p>
          {order.notes && <p className="pt-3"><span className="text-xs font-semibold uppercase tracking-widest text-gold-700">Notes</span><br />{order.notes}</p>}
          {order.giftWrap && <p className="pt-2 text-gold-700">🎁 Gift wrap requested</p>}
        </div>
        <div className="space-y-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-700">Items</p>
          {order.items.map((i) => <div key={`${i.product}${i.ml}`} className="flex justify-between"><span>{i.name} · {i.ml}ml × {i.qty}</span><span>{formatMoneyExact(i.price * i.qty)}</span></div>)}
          <div className="space-y-1 border-t border-obsidian-900/10 pt-3">
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {order.couponCode}</span><span>−{formatMoneyExact(order.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{formatMoneyExact(order.shippingPrice)}</span></div>
            <div className="flex justify-between font-medium"><span>Total</span><span>{formatMoneyExact(order.total)}</span></div>
            <p className="text-xs text-obsidian-800/60">{order.paymentMethod === 'card' ? 'Card' : 'Pay on delivery'} · {order.isPaid ? 'Paid' : 'Unpaid'}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 border-t border-obsidian-900/10 pt-6 sm:grid-cols-2">
        <div><label className="label">Status</label>
          <select className="field" value={status} disabled={locked} onChange={(e) => setStatus(e.target.value)}>
            {['processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {status === 'cancelled' && !locked && <p className="mt-1 text-xs text-amber-700">Cancelling returns the stock to inventory.</p>}
        </div>
        <div><label className="label">Tracking number</label><input className="field" value={tracking} disabled={locked} onChange={(e) => setTracking(e.target.value)} /></div>
      </div>
      <div className="mt-6 flex justify-end gap-3"><button onClick={onClose} className="btn-outline btn-sm">Close</button>{!locked && <button onClick={save} disabled={busy} className="btn-dark btn-sm">{busy ? 'Saving…' : 'Save'}</button>}</div>
    </Modal>
  );
}

export default function Orders() {
  usePageTitle('Admin · Orders');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const { data, loading, error, refetch } = useFetch('/admin/orders', { page, status });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-serif text-4xl">Orders</h1><p className="text-sm text-obsidian-800/60">{data ? `${data.total} orders` : ' '}</p></div>
        <select className="field !w-auto !py-2.5" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
          <option value="">All statuses</option>
          {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {error ? <ErrorState message={error.message} onRetry={refetch} /> : loading && !data ? <PageLoader /> : data.orders.length === 0 ? (
        <p className="card p-10 text-center text-sm text-obsidian-800/60">No orders found.</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream-100 text-xs uppercase tracking-widest text-obsidian-800/60"><tr><th className="p-4">Order</th><th>Date</th><th>Customer</th><th>Payment</th><th>Status</th><th className="text-right">Total</th><th className="pr-4 text-right">View</th></tr></thead>
            <tbody>
              {data.orders.map((o) => (
                <tr key={o._id} className="border-t border-obsidian-900/10">
                  <td className="p-4 font-medium">{o.orderNumber}</td>
                  <td>{formatDateTime(o.createdAt)}</td>
                  <td>{o.user?.name || '—'}</td>
                  <td><span className={`badge ${o.isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-cream-200 text-obsidian-800/70'}`}>{o.isPaid ? 'Paid' : o.paymentMethod === 'cod' ? 'COD' : 'Unpaid'}</span></td>
                  <td><span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span></td>
                  <td className="text-right">{formatMoneyExact(o.total)}</td>
                  <td className="pr-4 text-right"><button onClick={() => setSelected(o)} className="p-2 hover:text-gold-600" aria-label={`View ${o.orderNumber}`}><Eye className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
      {selected && <OrderModal order={selected} onClose={() => setSelected(null)} onSaved={() => { setSelected(null); refetch(); }} />}
    </div>
  );
}
