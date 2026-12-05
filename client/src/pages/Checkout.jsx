import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CreditCard, Gift, Lock, ShoppingBag, Tag, X } from 'lucide-react';
import { api } from '../api/client.js';
import { lineKey, useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/useApi.js';
import BottleArt from '../components/BottleArt.jsx';
import { EmptyState, Field, PageHeader } from '../components/ui.jsx';
import { formatMoneyExact, formatPrice } from '../utils/format.js';

const COUNTRIES = ['United States', 'United Kingdom', 'Canada', 'France', 'Germany', 'Italy', 'Spain', 'Netherlands', 'Switzerland', 'United Arab Emirates', 'Saudi Arabia', 'Pakistan', 'India', 'Australia', 'Japan', 'Singapore', 'Other'];

export default function Checkout() {
  usePageTitle('Checkout');
  const { items, subtotal, config, clear } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const saved = user?.address || {};
  const [form, setForm] = useState({
    fullName: saved.fullName || user?.name || '',
    phone: saved.phone || user?.phone || '',
    line1: saved.line1 || '',
    line2: saved.line2 || '',
    city: saved.city || '',
    state: saved.state || '',
    postalCode: saved.postalCode || '',
    country: saved.country || 'United States',
  });
  const [chosenPayment, setPayment] = useState(null);
  // Default to card when Stripe is configured (config loads asynchronously)
  const payment = chosenPayment || (config.stripeEnabled ? 'card' : 'cod');
  const [giftWrap, setGiftWrap] = useState(false);
  const [notes, setNotes] = useState('');
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const discount = coupon?.discount || 0;
  const discounted = Math.max(0, subtotal - discount);
  const shipping = discounted === 0 || discounted >= config.freeShippingThreshold ? 0 : config.flatShipping;
  const tax = Math.round(discounted * config.taxRate * 100) / 100;
  const total = discounted + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <EmptyState icon={ShoppingBag} title="Your bag is empty" text="Add a fragrance to your bag before checking out." action={<Link to="/shop" className="btn-dark">Explore Collections</Link>} />
      </div>
    );
  }

  const applyCoupon = async () => {
    if (!code.trim()) return;
    setCouponBusy(true);
    try {
      setCoupon(await api.post('/coupons/validate', { code, subtotal }));
      toast.success('Discount applied');
    } catch (e) {
      setCoupon(null);
      toast.error(e.message);
    } finally {
      setCouponBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api.post('/orders', {
        items: items.map((i) => ({ productId: i.productId, ml: i.ml, qty: i.qty })),
        shippingAddress: form,
        paymentMethod: payment,
        couponCode: coupon?.code,
        giftWrap,
        notes,
      });
      clear();
      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl; // Stripe-hosted payment page
        return;
      }
      navigate(`/order/${res.order._id}?placed=1`, { replace: true });
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Secure checkout" title="Checkout" />
      <form onSubmit={submit} className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

          <section className="card space-y-4 p-6">
            <h2 className="font-serif text-2xl">Shipping details</h2>
            <p className="text-xs text-obsidian-800/60">Order confirmation will be sent to {user.email}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className="field" required value={form.fullName} onChange={set('fullName')} autoComplete="name" /></Field>
              <Field label="Phone"><input className="field" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /></Field>
            </div>
            <Field label="Address"><input className="field" required value={form.line1} onChange={set('line1')} autoComplete="address-line1" placeholder="Street and number" /></Field>
            <Field label="Apartment, suite (optional)"><input className="field" value={form.line2} onChange={set('line2')} autoComplete="address-line2" /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="City"><input className="field" required value={form.city} onChange={set('city')} autoComplete="address-level2" /></Field>
              <Field label="State / Region"><input className="field" value={form.state} onChange={set('state')} autoComplete="address-level1" /></Field>
              <Field label="Postal code"><input className="field" required value={form.postalCode} onChange={set('postalCode')} autoComplete="postal-code" /></Field>
            </div>
            <Field label="Country">
              <select className="field" value={form.country} onChange={set('country')} autoComplete="country-name">
                {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
          </section>

          <section className="card space-y-4 p-6">
            <h2 className="font-serif text-2xl">Payment</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              {config.stripeEnabled && (
                <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${payment === 'card' ? 'border-gold-500 bg-cream-100' : 'border-obsidian-900/15'}`}>
                  <input type="radio" name="pay" checked={payment === 'card'} onChange={() => setPayment('card')} className="mt-1 accent-gold-600" />
                  <span><span className="flex items-center gap-2 text-sm font-medium"><CreditCard className="h-4 w-4" /> Card</span><span className="text-xs text-obsidian-800/60">Secure payment by Stripe</span></span>
                </label>
              )}
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${payment === 'cod' ? 'border-gold-500 bg-cream-100' : 'border-obsidian-900/15'}`}>
                <input type="radio" name="pay" checked={payment === 'cod'} onChange={() => setPayment('cod')} className="mt-1 accent-gold-600" />
                <span><span className="flex items-center gap-2 text-sm font-medium"><Banknote className="h-4 w-4" /> Pay on delivery</span><span className="text-xs text-obsidian-800/60">Cash or card to the courier</span></span>
              </label>
            </div>
            <label className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="h-4 w-4 accent-gold-600" /><Gift className="h-4 w-4 text-gold-600" /> Present as a gift (complimentary wrapping &amp; note card)</label>
            <Field label="Order notes (optional)"><textarea className="field" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery instructions or a gift message" /></Field>
          </section>
        </div>

        <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-28">
          <h2 className="font-serif text-2xl">Order Summary</h2>
          <ul className="space-y-3">
            {items.map((i) => (
              <li key={lineKey(i)} className="flex items-center gap-3">
                <div className="h-16 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-cream-200">{i.image ? <img src={i.image} alt="" className="h-full w-full object-cover" /> : <BottleArt accent={i.accent} label={i.name} />}</div>
                <div className="min-w-0 flex-1"><p className="truncate font-serif text-lg leading-tight">{i.name}</p><p className="text-xs text-obsidian-800/60">{i.ml}ml × {i.qty}</p></div>
                <span className="text-sm">{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <div>
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <span className="flex items-center gap-2"><Tag className="h-4 w-4" /> {coupon.code} applied</span>
                <button type="button" onClick={() => { setCoupon(null); setCode(''); }} aria-label="Remove code"><X className="h-4 w-4" /></button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input className="field !py-2.5 uppercase" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyCoupon())} aria-label="Discount code" />
                <button type="button" onClick={applyCoupon} disabled={couponBusy} className="btn-outline btn-sm">Apply</button>
              </div>
            )}
          </div>

          <div className="space-y-2 border-t border-obsidian-900/10 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatMoneyExact(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−{formatMoneyExact(discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{shipping === 0 ? 'Complimentary' : formatMoneyExact(shipping)}</span></div>
            {tax > 0 && <div className="flex justify-between"><span>Tax</span><span>{formatMoneyExact(tax)}</span></div>}
            <div className="flex justify-between border-t border-obsidian-900/10 pt-3 font-serif text-2xl"><span>Total</span><span>{formatMoneyExact(total)}</span></div>
          </div>

          <button disabled={busy} className="btn-dark w-full"><Lock className="h-4 w-4" /> {busy ? 'Placing order…' : payment === 'card' ? 'Pay securely' : 'Place order'}</button>
          <p className="text-center text-xs text-obsidian-800/50">By placing your order you agree to our <Link to="/terms" className="underline">Terms</Link>.</p>
        </aside>
      </form>
    </>
  );
}
