import { Link } from 'react-router-dom';
import { AlertTriangle, DollarSign, Mail, Package, ShoppingCart, Users } from 'lucide-react';
import { useFetch, usePageTitle } from '../../hooks/useApi.js';
import { ErrorState, PageLoader } from '../../components/ui.jsx';
import { formatDate, formatMoneyExact, formatPrice, STATUS_STYLES } from '../../utils/format.js';

function Stat({ icon: Icon, label, value, hint, to }) {
  const body = (
    <div className="card p-6 transition hover:border-gold-500/40">
      <div className="flex items-center justify-between"><span className="text-xs uppercase tracking-widest text-obsidian-800/60">{label}</span><Icon className="h-5 w-5 text-gold-600" /></div>
      <p className="mt-3 font-serif text-4xl">{value}</p>
      {hint && <p className="mt-1 text-xs text-obsidian-800/50">{hint}</p>}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

function RevenueChart({ series }) {
  const max = Math.max(1, ...series.map((d) => d.revenue));
  return (
    <div>
      <div className="flex h-48 items-end gap-1.5" role="img" aria-label="Revenue over the last 14 days">
        {series.map((d) => (
          <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end">
            <div className="rounded-t bg-gold-500/80 transition group-hover:bg-gold-600" style={{ height: `${Math.max(d.revenue ? 4 : 1, (d.revenue / max) * 100)}%` }} />
            <span className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-obsidian-900 px-2 py-1 text-[11px] text-cream-100 group-hover:block">
              {formatDate(d.date, { month: 'short', day: 'numeric' })}: {formatPrice(d.revenue)} · {d.orders} order{d.orders === 1 ? '' : 's'}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-obsidian-800/50">
        <span>{formatDate(series[0].date, { month: 'short', day: 'numeric' })}</span><span>{formatDate(series[series.length - 1].date, { month: 'short', day: 'numeric' })}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  usePageTitle('Admin');
  const { data: s, loading, error, refetch } = useFetch('/admin/stats');
  if (loading && !s) return <PageLoader />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <div className="space-y-8">
      <div><h1 className="font-serif text-4xl">Dashboard</h1><p className="text-sm text-obsidian-800/60">Performance overview of your Maison.</p></div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat icon={DollarSign} label="Revenue" value={formatPrice(Math.round(s.revenue))} hint={`Avg order ${formatMoneyExact(s.averageOrderValue)}`} />
        <Stat icon={ShoppingCart} label="Orders" value={s.orderCount} hint={`${s.byStatus.processing || 0} processing`} to="/admin/orders" />
        <Stat icon={Package} label="Products" value={s.productCount} to="/admin/products" />
        <Stat icon={Users} label="Customers" value={s.userCount} to="/admin/users" />
        <Stat icon={Mail} label="Unread messages" value={s.unreadMessages} to="/admin/messages" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <h2 className="mb-6 font-serif text-2xl">Revenue · last 14 days</h2>
          <RevenueChart series={s.series} />
        </section>

        <section className="card p-6">
          <h2 className="mb-4 font-serif text-2xl">Orders by status</h2>
          <ul className="space-y-3">
            {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((k) => (
              <li key={k} className="flex items-center justify-between text-sm"><span className={`badge ${STATUS_STYLES[k]}`}>{k}</span><span className="font-medium">{s.byStatus[k] || 0}</span></li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-2xl">Recent orders</h2><Link to="/admin/orders" className="text-xs uppercase tracking-widest text-gold-700 hover:underline">View all</Link></div>
          {s.recentOrders.length === 0 ? <p className="py-6 text-center text-sm text-obsidian-800/50">No orders yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-widest text-obsidian-800/50"><tr><th className="pb-3">Order</th><th className="pb-3">Customer</th><th className="pb-3">Status</th><th className="pb-3 text-right">Total</th></tr></thead>
                <tbody>
                  {s.recentOrders.map((o) => (
                    <tr key={o._id} className="border-t border-obsidian-900/10"><td className="py-3 font-medium">{o.orderNumber}</td><td>{o.user?.name || '—'}</td><td><span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span></td><td className="text-right">{formatMoneyExact(o.total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="mb-4 font-serif text-2xl">Top sellers</h2>
            {s.topProducts.length === 0 ? <p className="text-sm text-obsidian-800/50">No sales yet.</p> : (
              <ol className="space-y-3 text-sm">{s.topProducts.map((p, i) => <li key={p._id} className="flex justify-between gap-3"><span className="truncate">{i + 1}. {p.name}</span><span className="text-obsidian-800/60">{p.units} · {formatPrice(p.revenue)}</span></li>)}</ol>
            )}
          </section>
          <section className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-serif text-2xl"><AlertTriangle className="h-5 w-5 text-amber-600" /> Low stock</h2>
            {s.lowStock.length === 0 ? <p className="text-sm text-obsidian-800/50">Everything is well stocked.</p> : (
              <ul className="space-y-2 text-sm">{s.lowStock.map((p) => <li key={`${p._id}${p.ml}`} className="flex justify-between"><span>{p.name} <span className="text-obsidian-800/50">{p.ml}ml</span></span><span className={p.stock === 0 ? 'font-medium text-red-600' : 'text-amber-700'}>{p.stock} left</span></li>)}</ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
