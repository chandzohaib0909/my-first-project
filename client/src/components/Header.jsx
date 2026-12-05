import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Collections' },
  { to: '/about', label: 'Our Story' },
  { to: '/contact', label: 'Contact' },
];

export default function Header({ onSearch }) {
  const { user, logout, isAdmin } = useAuth();
  const { count, setOpen, config } = useCart();
  const wishlist = useWishlist();
  const [menu, setMenu] = useState(false);
  const [account, setAccount] = useState(false);
  const accountRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenu(false);
    setAccount(false);
  }, [location.pathname]);

  useEffect(() => {
    const close = (e) => accountRef.current && !accountRef.current.contains(e.target) && setAccount(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const navClass = ({ isActive }) =>
    `border-b-2 py-2 text-xs uppercase tracking-[0.2em] transition-colors ${
      isActive ? 'border-gold-500 font-medium text-obsidian-900' : 'border-transparent text-obsidian-800/70 hover:text-obsidian-900'
    }`;

  return (
    <>
      <div className="bg-obsidian-900 px-4 py-2.5 text-center text-[11px] uppercase tracking-widest text-cream-100">
        Complimentary shipping over ${config.freeShippingThreshold} &bull; Free discovery samples with every order &bull; Worldwide Express
      </div>

      <header className="sticky top-0 z-40 border-b border-obsidian-900/10 bg-cream-100/95 backdrop-blur-md">
        <div className="container-x flex h-20 items-center justify-between gap-4">
          <button className="rounded-lg p-2 hover:bg-cream-200 md:hidden" onClick={() => setMenu((m) => !m)} aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu}>
            {menu ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          <Link to="/" className="flex-shrink-0 text-left" aria-label="AURELIA — home">
            <span className="block font-serif text-3xl font-semibold leading-none tracking-[0.2em]">AURELIA</span>
            <span className="mt-1 block text-[10px] uppercase tracking-[0.35em] text-gold-600">Maison de Parfum</span>
          </Link>

          <nav className="hidden space-x-10 md:flex" aria-label="Primary">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>{l.label}</NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={onSearch} className="rounded-full p-2.5 hover:bg-cream-200" aria-label="Search fragrances">
              <Search className="h-5 w-5" />
            </button>

            <Link to="/wishlist" className="relative hidden rounded-full p-2.5 hover:bg-cream-200 sm:block" aria-label="Wishlist">
              <Heart className="h-5 w-5" />
              {wishlist.ids.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold-500 text-[9px] font-semibold text-obsidian-900">{wishlist.ids.length}</span>
              )}
            </Link>

            <div className="relative" ref={accountRef}>
              {user ? (
                <button onClick={() => setAccount((a) => !a)} className="flex items-center gap-2 rounded-full p-2.5 hover:bg-cream-200" aria-label="Account menu" aria-expanded={account}>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-obsidian-900 text-[11px] font-medium uppercase text-cream-100">{user.name[0]}</span>
                </button>
              ) : (
                <Link to="/login" className="block rounded-full p-2.5 hover:bg-cream-200" aria-label="Sign in">
                  <User className="h-5 w-5" />
                </Link>
              )}
              {account && user && (
                <div className="absolute right-0 top-full mt-2 w-60 animate-fade-in overflow-hidden rounded-xl border border-obsidian-900/10 bg-cream-50 shadow-xl">
                  <div className="border-b border-obsidian-900/10 px-4 py-3">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-obsidian-800/60">{user.email}</p>
                  </div>
                  <Link to="/account" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-cream-200"><User className="h-4 w-4" /> My account</Link>
                  <Link to="/account/orders" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-cream-200"><Package className="h-4 w-4" /> Orders</Link>
                  <Link to="/wishlist" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-cream-200"><Heart className="h-4 w-4" /> Wishlist</Link>
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-3 border-t border-obsidian-900/10 px-4 py-2.5 text-sm text-gold-700 hover:bg-cream-200"><LayoutDashboard className="h-4 w-4" /> Admin dashboard</Link>
                  )}
                  <button onClick={async () => { await logout(); navigate('/'); }} className="flex w-full items-center gap-3 border-t border-obsidian-900/10 px-4 py-2.5 text-left text-sm hover:bg-cream-200">
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>

            <button onClick={() => setOpen(true)} className="group relative flex items-center gap-2 rounded-full p-2.5 hover:bg-cream-200" aria-label={`Shopping bag, ${count} items`}>
              <ShoppingBag className="h-5 w-5 group-hover:text-gold-600" />
              <span className="hidden text-xs font-medium uppercase tracking-wider sm:inline">Bag</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-obsidian-900 text-[10px] font-medium text-cream-100">{count}</span>
            </button>
          </div>
        </div>

        {menu && (
          <nav className="animate-fade-in space-y-1 border-t border-obsidian-900/10 bg-cream-50 px-6 py-4 md:hidden" aria-label="Mobile">
            {[...links, { to: '/wishlist', label: 'Wishlist' }, user ? { to: '/account', label: 'My account' } : { to: '/login', label: 'Sign in' }].map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="block py-2.5 text-sm font-medium uppercase tracking-widest">{l.label}</NavLink>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
