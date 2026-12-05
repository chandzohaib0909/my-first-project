import { useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { Heart, LogOut, Package, User } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useFetch, usePageTitle } from '../hooks/useApi.js';
import { EmptyState, ErrorState, Field, PageHeader, PageLoader } from '../components/ui.jsx';
import { formatDate, formatMoneyExact, STATUS_STYLES } from '../utils/format.js';

function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const a = user.address || {};
  const [form, setForm] = useState({
    name: user.name, phone: user.phone || '',
    fullName: a.fullName || '', line1: a.line1 || '', line2: a.line2 || '', city: a.city || '', state: a.state || '', postalCode: a.postalCode || '', country: a.country || '',
  });
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwBusy, setPwBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { name, phone, ...address } = form;
      await updateProfile({ name, phone, address: { ...address, phone } });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const changePw = async (e) => {
    e.preventDefault();
    setPwBusy(true);
    try {
      await api.put('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={save} className="card space-y-4 p-6">
        <h2 className="font-serif text-2xl">Personal details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name"><input className="field" required value={form.name} onChange={set('name')} /></Field>
          <Field label="Email"><input className="field opacity-60" value={user.email} disabled /></Field>
          <Field label="Phone"><input className="field" value={form.phone} onChange={set('phone')} /></Field>
        </div>
        <h3 className="pt-4 font-serif text-xl">Default delivery address</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Recipient"><input className="field" value={form.fullName} onChange={set('fullName')} /></Field>
          <Field label="Address"><input className="field" value={form.line1} onChange={set('line1')} /></Field>
          <Field label="Apartment / suite"><input className="field" value={form.line2} onChange={set('line2')} /></Field>
          <Field label="City"><input className="field" value={form.city} onChange={set('city')} /></Field>
          <Field label="State / Region"><input className="field" value={form.state} onChange={set('state')} /></Field>
          <Field label="Postal code"><input className="field" value={form.postalCode} onChange={set('postalCode')} /></Field>
          <Field label="Country"><input className="field" value={form.country} onChange={set('country')} /></Field>
        </div>
        <button disabled={busy} className="btn-dark">{busy ? 'Saving…' : 'Save changes'}</button>
      </form>

      <form onSubmit={changePw} className="card space-y-4 p-6">
        <h2 className="font-serif text-2xl">Change password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Current password"><input className="field" type="password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" /></Field>
          <Field label="New password" hint="8+ characters, a letter and a number"><input className="field" type="password" required minLength={8} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" /></Field>
        </div>
        <button disabled={pwBusy} className="btn-outline">{pwBusy ? 'Updating…' : 'Update password'}</button>
      </form>
    </div>
  );
}

function Orders() {
  const { data, loading, error, refetch } = useFetch('/orders/mine');
  if (loading && !data) return <PageLoader />;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!data.orders.length) {
    return <EmptyState icon={Package} title="No orders yet" text="When you place an order it will appear here." action={<Link to="/shop" className="btn-dark">Explore Collections</Link>} />;
  }
  return (
    <div className="space-y-4">
      {data.orders.map((o) => (
        <Link key={o._id} to={`/order/${o._id}`} className="card flex flex-wrap items-center justify-between gap-4 p-5 transition hover:border-gold-500/50">
          <div>
            <p className="font-serif text-xl">{o.orderNumber}</p>
            <p className="text-xs text-obsidian-800/60">{formatDate(o.createdAt)} · {o.items.reduce((n, i) => n + i.qty, 0)} item(s)</p>
          </div>
          <div className="flex items-center gap-4">
            <span className={`badge ${STATUS_STYLES[o.status]}`}>{o.status}</span>
            <span className="font-medium">{formatMoneyExact(o.total)}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function Account() {
  usePageTitle('My account');
  const { user, logout } = useAuth();
  const tab = ({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${isActive ? 'bg-obsidian-900 text-cream-100' : 'hover:bg-cream-200'}`;

  return (
    <>
      <PageHeader eyebrow="My account" title={`Bonjour, ${user.name.split(' ')[0]}`} />
      <div className="container-x grid gap-8 py-12 lg:grid-cols-[240px_1fr]">
        <nav className="flex h-fit flex-row gap-2 overflow-x-auto lg:flex-col" aria-label="Account">
          <NavLink to="/account" end className={tab}><User className="h-4 w-4" /> Profile</NavLink>
          <NavLink to="/account/orders" className={tab}><Package className="h-4 w-4" /> Orders</NavLink>
          <NavLink to="/wishlist" className={tab}><Heart className="h-4 w-4" /> Wishlist</NavLink>
          <button onClick={logout} className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-cream-200"><LogOut className="h-4 w-4" /> Sign out</button>
        </nav>
        <div>
          <Routes>
            <Route index element={<Profile />} />
            <Route path="orders" element={<Orders />} />
          </Routes>
        </div>
      </div>
    </>
  );
}
