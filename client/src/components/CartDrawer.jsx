import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { lineKey, useCart } from '../context/CartContext.jsx';
import BottleArt from './BottleArt.jsx';
import { formatPrice } from '../utils/format.js';

export function CartLine({ item, compact = false }) {
  const { setQty, remove } = useCart();
  const key = lineKey(item);
  return (
    <div className="flex gap-4 rounded-xl border border-obsidian-900/10 bg-cream-100 p-3.5">
      <Link to={`/product/${item.slug}`} className={`${compact ? 'h-20 w-16' : 'h-28 w-24'} flex-shrink-0 overflow-hidden rounded-lg bg-cream-200`}>
        {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : <BottleArt accent={item.accent} label={item.name} ml={item.ml} />}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/product/${item.slug}`} className="block truncate font-serif text-lg leading-tight hover:text-gold-600">{item.name}</Link>
            <p className="text-xs text-obsidian-800/60">{item.ml}ml · {item.category}</p>
          </div>
          <button onClick={() => remove(key)} className="p-1 text-obsidian-800/40 hover:text-red-600" aria-label={`Remove ${item.name}`}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center rounded-lg border border-obsidian-900/15">
            <button onClick={() => setQty(key, item.qty - 1)} disabled={item.qty <= 1} className="p-2 hover:text-gold-600 disabled:opacity-30" aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-8 text-center text-sm" aria-live="polite">{item.qty}</span>
            <button onClick={() => setQty(key, item.qty + 1)} disabled={item.qty >= (item.maxQty || 10)} className="p-2 hover:text-gold-600 disabled:opacity-30" aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          <span className="text-sm font-medium text-gold-600">{formatPrice(item.price * item.qty)}</span>
        </div>
      </div>
    </div>
  );
}

export default function CartDrawer() {
  const { open, setOpen, items, subtotal, config } = useCart();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, setOpen]);

  if (!open) return null;

  const remaining = Math.max(0, config.freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / config.freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 animate-fade-in bg-obsidian-900/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-in flex-col border-l border-obsidian-900/10 bg-cream-50 shadow-2xl" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="flex items-center justify-between border-b border-obsidian-900/10 bg-cream-100 p-6">
          <div>
            <h2 className="font-serif text-2xl">Your Shopping Bag</h2>
            <p className="text-xs text-obsidian-800/60">Complimentary gift wrapping included</p>
          </div>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-cream-200" aria-label="Close bag"><X className="h-5 w-5" /></button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-obsidian-900/10 px-6 py-3">
            <p className="mb-2 text-xs text-obsidian-800/70">
              {remaining > 0 ? <>Add <strong>{formatPrice(remaining)}</strong> more for complimentary shipping</> : <strong className="text-gold-700">You've unlocked complimentary shipping ✓</strong>}
            </p>
            <div className="h-1 overflow-hidden rounded-full bg-cream-200"><div className="h-full bg-gold-500 transition-all" style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center text-obsidian-800/50">
              <ShoppingBag className="mb-3 h-10 w-10 stroke-1" />
              <p className="font-serif text-xl text-obsidian-900">Your bag is empty</p>
              <p className="mt-1 max-w-xs text-xs">Explore our fragrance collections to find your signature scent.</p>
              <Link to="/shop" onClick={() => setOpen(false)} className="btn-dark mt-6">Explore Collections</Link>
            </div>
          ) : (
            items.map((item) => <CartLine key={lineKey(item)} item={item} compact />)
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-4 border-t border-obsidian-900/10 bg-cream-100 p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm uppercase tracking-widest text-obsidian-800/70">Subtotal</span>
              <span className="font-serif text-2xl font-semibold">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-xs text-obsidian-800/50">Shipping and discount codes are calculated at checkout.</p>
            <Link to="/checkout" onClick={() => setOpen(false)} className="btn-dark w-full">Proceed to Checkout</Link>
            <Link to="/cart" onClick={() => setOpen(false)} className="btn-outline w-full">View Bag</Link>
          </div>
        )}
      </aside>
    </div>
  );
}
