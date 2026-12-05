import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { lineKey, useCart } from '../context/CartContext.jsx';
import { CartLine } from '../components/CartDrawer.jsx';
import { EmptyState, PageHeader } from '../components/ui.jsx';
import { usePageTitle } from '../hooks/useApi.js';
import { formatPrice } from '../utils/format.js';

export default function Cart() {
  usePageTitle('Your Bag');
  const { items, subtotal, config, shippingFor, clear } = useCart();
  const shipping = shippingFor(subtotal);
  const remaining = Math.max(0, config.freeShippingThreshold - subtotal);

  return (
    <>
      <PageHeader eyebrow="Complimentary gift wrapping" title="Your Shopping Bag" />
      <div className="container-x py-12">
        {items.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="Your bag is empty" text="Explore our fragrance collections to find your signature scent." action={<Link to="/shop" className="btn-dark">Explore Collections</Link>} />
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
            <div className="space-y-3">
              {items.map((item) => <CartLine key={lineKey(item)} item={item} />)}
              <button onClick={clear} className="pt-2 text-xs uppercase tracking-widest text-obsidian-800/50 hover:text-red-600">Empty bag</button>
            </div>

            <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-28">
              <h2 className="font-serif text-2xl">Order Summary</h2>
              <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span>Shipping</span><span>{shipping === 0 ? 'Complimentary' : formatPrice(shipping)}</span></div>
              {remaining > 0 && <p className="rounded-lg bg-cream-200 p-3 text-xs">Add <strong>{formatPrice(remaining)}</strong> more to unlock complimentary shipping.</p>}
              <div className="flex justify-between border-t border-obsidian-900/10 pt-4 font-serif text-2xl"><span>Total</span><span>{formatPrice(subtotal + shipping)}</span></div>
              <p className="text-xs text-obsidian-800/50">Discount codes and taxes are applied at checkout.</p>
              <Link to="/checkout" className="btn-dark w-full">Proceed to Checkout</Link>
              <Link to="/shop" className="block text-center text-xs uppercase tracking-widest text-obsidian-800/60 hover:text-gold-600">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
