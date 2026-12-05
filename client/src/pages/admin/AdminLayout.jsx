import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Gem, LayoutDashboard, LogOut, Mail, Menu, Package, ShoppingBag, Store, Tag, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { PageLoader } from '../../components/ui.jsx';

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Gem },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/users', label: 'Customers', icon: Users },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const link = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${isActive ? 'bg-gold-500 text-obsidian-900 font-medium' : 'text-cream-200/70 hover:bg-obsidian-800 hover:text-cream-100'}`;

  const sidebar = (
    <div className="flex h-full flex-col bg-obsidian-900 p-5">
      <Link to="/admin" className="mb-8 block px-2">
        <span className="font-serif text-2xl tracking-[0.2em] text-cream-100">AURELIA</span>
        <span className="block text-[10px] uppercase tracking-[0.35em] text-gold-500">Admin</span>
      </Link>
      <nav className="flex-1 space-y-1" onClick={() => setOpen(false)}>
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={link}><Icon className="h-4 w-4" /> {label}</NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-cream-100/10 pt-4">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-cream-200/70 hover:bg-obsidian-800"><Store className="h-4 w-4" /> View storefront</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-cream-200/70 hover:bg-obsidian-800"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream-100 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-obsidian-900/60" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-64 animate-fade-in">{sidebar}</div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-obsidian-900/10 bg-cream-100/95 px-4 py-3 backdrop-blur sm:px-8">
          <button className="rounded-lg p-2 hover:bg-cream-200 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <p className="hidden items-center gap-2 text-sm text-obsidian-800/60 lg:flex"><ShoppingBag className="h-4 w-4" /> Store administration</p>
          <p className="text-sm">{user.name} <span className="badge ml-2 bg-gold-500/20 text-gold-700">Admin</span></p>
        </header>
        <main className="p-4 sm:p-8">
          <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
        </main>
      </div>
    </div>
  );
}
