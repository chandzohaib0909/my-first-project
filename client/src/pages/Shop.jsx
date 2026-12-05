import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useFetch, usePageTitle } from '../hooks/useApi.js';
import ProductCard from '../components/ProductCard.jsx';
import { EmptyState, ErrorState, PageHeader, Pagination, ProductSkeleton } from '../components/ui.jsx';

const SORTS = [
  ['featured', 'Featured'],
  ['newest', 'Newest'],
  ['popular', 'Best Selling'],
  ['rating', 'Top Rated'],
  ['price-asc', 'Price: Low to High'],
  ['price-desc', 'Price: High to Low'],
];

export default function Shop() {
  usePageTitle('Collections');
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState(params.get('q') || '');

  const category = params.get('category') || 'All';
  const family = params.get('family') || '';
  const sort = params.get('sort') || 'featured';
  const page = Number(params.get('page')) || 1;
  const q = params.get('q') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') || '';
  const newArrival = params.get('newArrival') || '';

  const meta = useFetch('/products/filters');
  const { data, loading, error, refetch } = useFetch('/products', {
    category: category === 'All' ? '' : category,
    family, sort, page, q, maxPrice, inStock, newArrival, limit: 9,
  });

  useEffect(() => setSearch(q), [q]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next);
  };

  const activeCount = [family, maxPrice, inStock, newArrival, q].filter(Boolean).length + (category !== 'All' ? 1 : 0);
  const priceMax = meta.data?.priceRange?.max || 300;

  const filterPanel = (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-xs font-medium uppercase tracking-[0.2em]">Olfactory Family</h3>
        <div className="flex flex-wrap gap-2">
          {(meta.data?.families || []).map((f) => (
            <button key={f} onClick={() => update({ family: family === f ? '' : f })} aria-pressed={family === f}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${family === f ? 'border-obsidian-900 bg-obsidian-900 text-cream-100' : 'border-obsidian-900/15 hover:border-gold-500'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 flex items-center justify-between text-xs font-medium uppercase tracking-[0.2em]">
          Max Price <span className="font-sans normal-case tracking-normal text-gold-600">{maxPrice ? `$${maxPrice}` : 'Any'}</span>
        </h3>
        <input type="range" min={Math.max(0, (meta.data?.priceRange?.min || 0) - 10)} max={priceMax} step="5" value={maxPrice || priceMax}
          onChange={(e) => update({ maxPrice: Number(e.target.value) >= priceMax ? '' : e.target.value })}
          className="w-full accent-gold-600" aria-label="Maximum price" />
      </div>

      <div className="space-y-3 text-sm">
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" checked={inStock === 'true'} onChange={(e) => update({ inStock: e.target.checked ? 'true' : '' })} className="h-4 w-4 accent-gold-600" /> In stock only
        </label>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" checked={newArrival === 'true'} onChange={(e) => update({ newArrival: e.target.checked ? 'true' : '' })} className="h-4 w-4 accent-gold-600" /> New arrivals
        </label>
      </div>

      {activeCount > 0 && (
        <button onClick={() => { setParams({}); setFiltersOpen(false); }} className="flex items-center gap-1.5 text-xs uppercase tracking-widest text-obsidian-800/60 hover:text-gold-600">
          <X className="h-3.5 w-3.5" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <PageHeader eyebrow="The Fragrance Wardrobe" title="Our Collections" subtitle="Filter by olfactory identity to discover your signature scent." />

      <div className="container-x py-10">
        {/* Category pills + search + sort */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-3">
            {['All', 'Unisex', 'Women', 'Men'].map((c) => (
              <button key={c} onClick={() => update({ category: c === 'All' ? '' : c })} aria-pressed={category === c}
                className={`rounded-xl px-6 py-3 text-xs uppercase tracking-widest transition ${category === c ? 'bg-obsidian-900 text-cream-100' : 'border border-obsidian-900/15 bg-cream-50 hover:border-gold-500'}`}>
                {c === 'All' ? 'All Scents' : c}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={(e) => { e.preventDefault(); update({ q: search.trim() }); }} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian-800/40" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes, names…" className="field !w-56 !py-2.5 pl-10" aria-label="Search" />
            </form>
            <select value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? '' : e.target.value })} className="field !w-auto !py-2.5" aria-label="Sort by">
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <button onClick={() => setFiltersOpen(true)} className="btn-outline btn-sm lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters{activeCount ? ` (${activeCount})` : ''}</button>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
          <aside className="hidden lg:block">{filterPanel}</aside>

          <div>
            <p className="mb-5 text-sm text-obsidian-800/60" aria-live="polite">
              {loading ? 'Loading…' : `${data?.total ?? 0} fragrance${data?.total === 1 ? '' : 's'}`}
              {q && <> for “{q}”</>}
            </p>

            {error ? (
              <ErrorState message={error.message} onRetry={refetch} />
            ) : loading && !data ? (
              <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <ProductSkeleton key={i} />)}</div>
            ) : data.products.length === 0 ? (
              <EmptyState icon={Search} title="No fragrances found" text="Try removing a filter or searching a different note." action={<button className="btn-dark" onClick={() => setParams({})}>Reset filters</button>} />
            ) : (
              <>
                <div className={`grid gap-8 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${loading ? 'opacity-50' : ''}`}>
                  {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
                </div>
                <Pagination page={data.page} pages={data.pages} onChange={(n) => { update({ page: n > 1 ? String(n) : '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
              </>
            )}
          </div>
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-obsidian-900/60" onClick={() => setFiltersOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] animate-fade-up overflow-y-auto rounded-t-2xl bg-cream-50 p-6">
            <div className="mb-6 flex items-center justify-between"><h2 className="font-serif text-2xl">Filters</h2><button onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X className="h-5 w-5" /></button></div>
            {filterPanel}
            <button onClick={() => setFiltersOpen(false)} className="btn-dark mt-8 w-full">Show {data?.total ?? ''} results</button>
          </div>
        </div>
      )}
    </>
  );
}
