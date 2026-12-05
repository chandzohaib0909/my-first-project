import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeCheck, Check, Heart, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { api } from '../api/client.js';
import { useFetch, usePageTitle } from '../hooks/useApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import BottleArt from '../components/BottleArt.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { BackLink, ErrorState, PageLoader, Rating } from '../components/ui.jsx';
import { formatDate, formatPrice } from '../utils/format.js';

function Meter({ label, value }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs uppercase tracking-widest"><span>{label}</span><span className="text-obsidian-800/50">{value}/5</span></div>
      <div className="flex gap-1.5">{[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= value ? 'bg-gold-500' : 'bg-cream-200'}`} />)}</div>
    </div>
  );
}

function NoteRow({ title, items = [] }) {
  if (!items.length) return null;
  return (
    <div className="flex gap-4 border-b border-obsidian-900/10 py-4 last:border-0">
      <span className="w-24 flex-shrink-0 text-xs font-medium uppercase tracking-widest text-gold-600">{title}</span>
      <span className="text-sm">{items.join(' · ')}</span>
    </div>
  );
}

function Reviews({ product, onChange }) {
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, refetch } = useFetch(`/products/${product._id}/reviews`);
  const [form, setForm] = useState({ rating: 5, title: '', comment: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`/products/${product._id}/reviews`, form);
      toast.success('Thank you for your review');
      setForm({ rating: 5, title: '', comment: '' });
      await refetch();
      onChange();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    try {
      await api.del(`/reviews/${id}`);
      await refetch();
      onChange();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const reviews = data?.reviews || [];
  const alreadyReviewed = reviews.some((r) => r.user === user?._id);

  return (
    <section className="grid gap-12 lg:grid-cols-3" id="reviews">
      <div>
        <h2 className="font-serif text-3xl">Reviews</h2>
        <div className="mt-4 flex items-end gap-3">
          <span className="font-serif text-6xl leading-none">{product.ratingAvg ? product.ratingAvg.toFixed(1) : '—'}</span>
          <div className="pb-1"><Rating value={product.ratingAvg} size="lg" /><p className="mt-1 text-xs text-obsidian-800/60">{product.numReviews} review{product.numReviews === 1 ? '' : 's'}</p></div>
        </div>

        {user ? (
          alreadyReviewed ? (
            <p className="mt-8 rounded-xl bg-cream-200 p-4 text-sm">You've reviewed this fragrance — thank you.</p>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-4">
              <h3 className="font-serif text-xl">Write a review</h3>
              <div role="radiogroup" aria-label="Rating" className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })} role="radio" aria-checked={form.rating === n} aria-label={`${n} stars`} className="text-2xl leading-none">
                    <span className={n <= form.rating ? 'text-gold-500' : 'text-obsidian-900/20'}>★</span>
                  </button>
                ))}
              </div>
              <input className="field" placeholder="Title (optional)" maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <textarea className="field" rows={4} required minLength={5} placeholder="Share your experience with this fragrance…" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              <button disabled={busy} className="btn-dark w-full">{busy ? 'Submitting…' : 'Submit review'}</button>
            </form>
          )
        ) : (
          <p className="mt-8 text-sm text-obsidian-800/70"><Link to="/login" state={{ from: `/product/${product.slug}` }} className="underline hover:text-gold-600">Sign in</Link> to write a review.</p>
        )}
      </div>

      <div className="lg:col-span-2">
        {loading && !data ? <p className="text-sm text-obsidian-800/50">Loading reviews…</p> : reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed border-obsidian-900/15 p-10 text-center text-sm text-obsidian-800/60">No reviews yet. Be the first to share your impressions.</p>
        ) : (
          <ul className="divide-y divide-obsidian-900/10">
            {reviews.map((r) => (
              <li key={r._id} className="py-6 first:pt-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Rating value={r.rating} />
                    {r.title && <p className="mt-2 font-serif text-xl">{r.title}</p>}
                  </div>
                  {(user?._id === r.user || user?.role === 'admin') && (
                    <button onClick={() => remove(r._id)} className="p-1 text-obsidian-800/40 hover:text-red-600" aria-label="Delete review"><Trash2 className="h-4 w-4" /></button>
                  )}
                </div>
                <p className="mt-2 text-sm font-light leading-relaxed text-obsidian-800/80">{r.comment}</p>
                <p className="mt-3 flex flex-wrap items-center gap-3 text-xs text-obsidian-800/50">
                  <span>{r.name}</span><span>{formatDate(r.createdAt)}</span>
                  {r.verifiedPurchase && <span className="flex items-center gap-1 text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" /> Verified purchase</span>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, refetch } = useFetch(`/products/${slug}`);
  const { add } = useCart();
  const wishlist = useWishlist();
  const [ml, setMl] = useState(null);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');

  const product = data?.product;
  usePageTitle(product?.name);

  useEffect(() => {
    if (product) {
      const first = product.sizes.find((s) => s.stock > 0) || product.sizes[0];
      setMl(first.ml);
      setQty(1);
      setTab('description');
    }
  }, [product?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !data) return <PageLoader />;
  if (error) {
    return (
      <div className="container-x py-16">
        <ErrorState message={error.status === 404 ? "We couldn't find that fragrance." : error.message} onRetry={error.status === 404 ? () => navigate('/shop') : refetch} />
      </div>
    );
  }
  if (!product) return null;

  const size = product.sizes.find((s) => s.ml === ml) || product.sizes[0];
  const saved = wishlist.has(product._id);
  const maxQty = Math.max(1, Math.min(10, size.stock));
  const lowStock = size.stock > 0 && size.stock <= 5;

  return (
    <>
      <div className="container-x pt-8"><BackLink to="/shop">Back to collections</BackLink></div>

      <div className="container-x grid gap-12 py-8 lg:grid-cols-2 lg:gap-16">
        {/* Visual */}
        <div className="space-y-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-obsidian-900/10 bg-cream-200">
            {product.images?.[0] ? <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" /> : <BottleArt accent={product.accent} label={product.name} ml={size.ml} />}
            {product.newArrival && <span className="badge absolute left-4 top-4 bg-gold-500 text-obsidian-900">New</span>}
          </div>
          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((src) => <img key={src} src={src} alt="" className="aspect-square rounded-xl border border-obsidian-900/10 object-cover" />)}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="eyebrow">{product.category} · {product.family}</p>
          <h1 className="mt-2 font-serif text-5xl leading-tight">{product.name}</h1>
          {product.tagline && <p className="mt-2 font-serif text-xl italic text-obsidian-800/70">{product.tagline}</p>}
          <a href="#reviews" className="mt-4 inline-block"><Rating value={product.ratingAvg} count={product.numReviews} /></a>

          <p className="mt-6 text-3xl font-medium text-gold-600">{formatPrice(size.price)}</p>
          <p className="mt-1 text-xs text-obsidian-800/60">{product.concentration}</p>

          <div className="mt-8">
            <p className="label">Size</p>
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Size">
              {product.sizes.map((s) => (
                <button key={s.ml} role="radio" aria-checked={s.ml === ml} disabled={s.stock < 1}
                  onClick={() => { setMl(s.ml); setQty(1); }}
                  className={`min-w-[96px] rounded-xl border px-5 py-3 text-left transition disabled:opacity-40 ${s.ml === ml ? 'border-obsidian-900 bg-obsidian-900 text-cream-100' : 'border-obsidian-900/15 hover:border-gold-500'}`}>
                  <span className="block text-sm font-medium">{s.ml} ml</span>
                  <span className={`block text-xs ${s.ml === ml ? 'text-cream-200/70' : 'text-obsidian-800/60'}`}>{s.stock < 1 ? 'Sold out' : formatPrice(s.price)}</span>
                </button>
              ))}
            </div>
            {lowStock && <p className="mt-3 text-xs font-medium text-amber-700">Only {size.stock} left in stock</p>}
          </div>

          <div className="mt-8 flex flex-wrap items-stretch gap-3">
            <div className="inline-flex items-center rounded-xl border border-obsidian-900/15">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-3 hover:text-gold-600" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center text-sm" aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(maxQty, q + 1))} className="px-4 py-3 hover:text-gold-600" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
            </div>
            <button disabled={size.stock < 1} onClick={() => add(product, size.ml, qty)} className="btn-dark min-w-[200px] flex-1"><ShoppingBag className="h-4 w-4" /> {size.stock < 1 ? 'Sold out' : 'Add to Bag'}</button>
            <button onClick={() => wishlist.toggle(product._id, product.name)} aria-pressed={saved} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} className="rounded-xl border border-obsidian-900/15 px-4 hover:border-gold-500">
              <Heart className={`h-5 w-5 ${saved ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>

          <ul className="mt-8 grid gap-3 text-sm text-obsidian-800/80 sm:grid-cols-3">
            <li className="flex items-center gap-2"><Truck className="h-4 w-4 text-gold-600" /> Express shipping</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold-600" /> 100% authentic</li>
            <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-gold-600" /> 14-day returns</li>
          </ul>

          <div className="mt-10 grid grid-cols-2 gap-6 rounded-2xl border border-obsidian-900/10 bg-cream-50 p-6">
            <Meter label="Longevity" value={product.longevity} />
            <Meter label="Sillage" value={product.sillage} />
          </div>

          {/* Tabs */}
          <div className="mt-10">
            <div className="flex gap-6 border-b border-obsidian-900/10" role="tablist">
              {[['description', 'Description'], ['notes', 'Notes'], ['details', 'Details']].map(([k, l]) => (
                <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
                  className={`-mb-px border-b-2 pb-3 text-xs uppercase tracking-[0.2em] ${tab === k ? 'border-gold-500 font-medium' : 'border-transparent text-obsidian-800/60 hover:text-obsidian-900'}`}>{l}</button>
              ))}
            </div>
            <div className="pt-6" role="tabpanel">
              {tab === 'description' && <p className="text-sm font-light leading-relaxed text-obsidian-800/80">{product.description}</p>}
              {tab === 'notes' && (
                <div>
                  <NoteRow title="Top" items={product.notes?.top} />
                  <NoteRow title="Heart" items={product.notes?.heart} />
                  <NoteRow title="Base" items={product.notes?.base} />
                </div>
              )}
              {tab === 'details' && (
                <dl className="grid grid-cols-2 gap-y-3 text-sm">
                  <dt className="text-obsidian-800/60">Concentration</dt><dd>{product.concentration}</dd>
                  <dt className="text-obsidian-800/60">Family</dt><dd>{product.family}</dd>
                  <dt className="text-obsidian-800/60">Best for</dt><dd>{product.season?.join(', ') || 'All seasons'}</dd>
                  <dt className="text-obsidian-800/60">Origin</dt><dd>Formulated &amp; bottled in Grasse</dd>
                  <dt className="text-obsidian-800/60">Vegan</dt><dd className="flex items-center gap-1"><Check className="h-4 w-4 text-emerald-600" /> Cruelty-free</dd>
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-x border-t border-obsidian-900/10 py-16"><Reviews product={product} onChange={refetch} /></div>

      {data.related?.length > 0 && (
        <div className="container-x border-t border-obsidian-900/10 py-16">
          <h2 className="mb-8 font-serif text-3xl">You may also love</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{data.related.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        </div>
      )}
    </>
  );
}
