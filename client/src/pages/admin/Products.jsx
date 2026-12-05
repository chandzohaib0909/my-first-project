import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../../api/client.js';
import { useFetch, usePageTitle } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import BottleArt from '../../components/BottleArt.jsx';
import { ErrorState, Field, Modal, PageLoader, Pagination } from '../../components/ui.jsx';
import { formatPrice } from '../../utils/format.js';

const EMPTY = {
  name: '', tagline: '', description: '', category: 'Unisex', family: '', concentration: 'Eau de Parfum',
  top: '', heart: '', base: '', images: '', accent: '#C5A059', longevity: 4, sillage: 4, season: '',
  featured: false, newArrival: false, active: true,
  sizes: [{ ml: 50, price: 150, stock: 20 }],
};

const csv = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

const toForm = (p) => ({
  ...EMPTY, ...p,
  tagline: p.tagline || '', family: p.family || '',
  top: (p.notes?.top || []).join(', '), heart: (p.notes?.heart || []).join(', '), base: (p.notes?.base || []).join(', '),
  images: (p.images || []).join(', '), season: (p.season || []).join(', '),
});

const toPayload = (f) => ({
  name: f.name, tagline: f.tagline, description: f.description, category: f.category, family: f.family, concentration: f.concentration,
  notes: { top: csv(f.top), heart: csv(f.heart), base: csv(f.base) },
  sizes: f.sizes.map((s) => ({ ml: Number(s.ml), price: Number(s.price), stock: Number(s.stock) })),
  images: csv(f.images), accent: f.accent, longevity: Number(f.longevity), sillage: Number(f.sillage), season: csv(f.season),
  featured: f.featured, newArrival: f.newArrival, active: f.active,
});

function ProductForm({ initial, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(initial ? toForm(initial) : EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setSize = (i, k, v) => setF((x) => ({ ...x, sizes: x.sizes.map((s, idx) => (idx === i ? { ...s, [k]: v } : s)) }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (initial) await api.put(`/admin/products/${initial._id}`, toPayload(f));
      else await api.post('/admin/products', toPayload(f));
      toast.success(initial ? 'Product updated' : 'Product created');
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={initial ? `Edit ${initial.name}` : 'New fragrance'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name"><input className="field" required value={f.name} onChange={set('name')} /></Field>
          <Field label="Tagline"><input className="field" value={f.tagline} onChange={set('tagline')} /></Field>
        </div>
        <Field label="Description"><textarea className="field" rows={3} required minLength={10} value={f.description} onChange={set('description')} /></Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Category"><select className="field" value={f.category} onChange={set('category')}>{['Unisex', 'Women', 'Men'].map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Family"><input className="field" value={f.family} onChange={set('family')} placeholder="Woody, Floral…" /></Field>
          <Field label="Concentration"><select className="field" value={f.concentration} onChange={set('concentration')}>{['Extrait de Parfum', 'Eau de Parfum', 'Eau de Toilette'].map((c) => <option key={c}>{c}</option>)}</select></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Top notes" hint="Comma separated"><input className="field" value={f.top} onChange={set('top')} /></Field>
          <Field label="Heart notes"><input className="field" value={f.heart} onChange={set('heart')} /></Field>
          <Field label="Base notes"><input className="field" value={f.base} onChange={set('base')} /></Field>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between"><span className="label !mb-0">Sizes, prices &amp; stock</span><button type="button" onClick={() => setF((x) => ({ ...x, sizes: [...x.sizes, { ml: 100, price: 200, stock: 10 }] }))} className="text-xs uppercase tracking-widest text-gold-700 hover:underline">+ Add size</button></div>
          <div className="space-y-2">
            {f.sizes.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2">
                <input className="field" type="number" min="1" required value={s.ml} onChange={(e) => setSize(i, 'ml', e.target.value)} aria-label="Millilitres" />
                <input className="field" type="number" min="0" step="0.01" required value={s.price} onChange={(e) => setSize(i, 'price', e.target.value)} aria-label="Price" />
                <input className="field" type="number" min="0" required value={s.stock} onChange={(e) => setSize(i, 'stock', e.target.value)} aria-label="Stock" />
                <button type="button" disabled={f.sizes.length === 1} onClick={() => setF((x) => ({ ...x, sizes: x.sizes.filter((_, idx) => idx !== i) }))} className="p-2 text-obsidian-800/40 hover:text-red-600 disabled:opacity-30" aria-label="Remove size"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            <p className="text-xs text-obsidian-800/50">Columns: ml · price (USD) · stock</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Image URLs (optional)" hint="Comma separated. Leave blank to use generated bottle art."><input className="field" value={f.images} onChange={set('images')} placeholder="https://…" /></Field>
          <Field label="Seasons"><input className="field" value={f.season} onChange={set('season')} placeholder="Spring, Autumn" /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Liquid colour"><input className="h-[46px] w-full cursor-pointer rounded-xl border border-obsidian-900/15 bg-cream-50 p-1" type="color" value={f.accent} onChange={set('accent')} /></Field>
          <Field label="Longevity (1-5)"><input className="field" type="number" min="1" max="5" value={f.longevity} onChange={set('longevity')} /></Field>
          <Field label="Sillage (1-5)"><input className="field" type="number" min="1" max="5" value={f.sillage} onChange={set('sillage')} /></Field>
          <div className="h-24 w-20 overflow-hidden rounded-lg"><BottleArt accent={f.accent} label={f.name} /></div>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          {[['featured', 'Featured on homepage'], ['newArrival', 'New arrival'], ['active', 'Visible in store']].map(([k, l]) => (
            <label key={k} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-gold-600" checked={f[k]} onChange={set(k)} /> {l}</label>
          ))}
        </div>
        <div className="flex justify-end gap-3 border-t border-obsidian-900/10 pt-4">
          <button type="button" onClick={onClose} className="btn-outline btn-sm">Cancel</button>
          <button disabled={busy} className="btn-dark btn-sm">{busy ? 'Saving…' : 'Save fragrance'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Products() {
  usePageTitle('Admin · Products');
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const { data, loading, error, refetch } = useFetch('/admin/products', { page, q: query });

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}” permanently? This also removes its reviews.`)) return;
    try {
      await api.del(`/admin/products/${p._id}`);
      toast.success('Product deleted');
      refetch();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-serif text-4xl">Products</h1><p className="text-sm text-obsidian-800/60">{data ? `${data.total} fragrances` : ' '}</p></div>
        <div className="flex gap-3">
          <form onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(q); }} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian-800/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="field !w-52 !py-2.5 pl-10" aria-label="Search products" />
          </form>
          <button onClick={() => setEditing('new')} className="btn-dark btn-sm"><Plus className="h-4 w-4" /> New</button>
        </div>
      </div>

      {error ? <ErrorState message={error.message} onRetry={refetch} /> : loading && !data ? <PageLoader /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream-100 text-xs uppercase tracking-widest text-obsidian-800/60">
              <tr><th className="p-4">Fragrance</th><th>Category</th><th>Price</th><th>Stock</th><th>Sold</th><th>Status</th><th className="pr-4 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p._id} className="border-t border-obsidian-900/10">
                  <td className="p-4"><div className="flex items-center gap-3"><div className="h-12 w-10 flex-shrink-0 overflow-hidden rounded bg-cream-200">{p.images?.[0] ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : <BottleArt accent={p.accent} />}</div><div><p className="font-medium">{p.name}</p><p className="text-xs text-obsidian-800/50">{p.family}</p></div></div></td>
                  <td>{p.category}</td>
                  <td>{formatPrice(p.minPrice)}+</td>
                  <td className={p.totalStock <= 5 ? 'font-medium text-red-600' : ''}>{p.totalStock}</td>
                  <td>{p.sold}</td>
                  <td><span className={`badge ${p.active ? 'bg-emerald-100 text-emerald-800' : 'bg-cream-200 text-obsidian-800/60'}`}>{p.active ? 'Live' : 'Hidden'}</span>{p.featured && <span className="badge ml-1 bg-gold-500/20 text-gold-700">Featured</span>}</td>
                  <td className="pr-4 text-right">
                    <button onClick={() => setEditing(p)} className="p-2 hover:text-gold-600" aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(p)} className="p-2 hover:text-red-600" aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}

      {editing && <ProductForm initial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refetch(); }} />}
    </div>
  );
}
