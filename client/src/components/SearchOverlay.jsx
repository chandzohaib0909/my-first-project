import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { api } from '../api/client.js';
import { useDebounced } from '../hooks/useApi.js';
import BottleArt from './BottleArt.jsx';
import { formatPrice, minPrice } from '../utils/format.js';

export default function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounced(q.trim(), 250);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  useEffect(() => {
    if (debounced.length < 2) {
      setResults([]);
      return;
    }
    let live = true;
    setLoading(true);
    api
      .get('/products', { q: debounced, limit: 6 })
      .then((d) => live && setResults(d.products))
      .catch(() => live && setResults([]))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [debounced]);

  if (!open) return null;

  const go = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    onClose();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 animate-fade-in bg-obsidian-900/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-16 w-[calc(100%-2rem)] max-w-2xl animate-fade-up overflow-hidden rounded-2xl bg-cream-50 shadow-2xl" role="dialog" aria-modal="true" aria-label="Search">
        <form onSubmit={go} className="flex items-center gap-3 border-b border-obsidian-900/10 px-5">
          <Search className="h-5 w-5 text-obsidian-800/50" />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, note or family — oud, rose, vetiver…" className="flex-1 bg-transparent py-5 text-base focus:outline-none" aria-label="Search fragrances" />
          <button type="button" onClick={onClose} className="rounded-full p-2 hover:bg-cream-200" aria-label="Close search"><X className="h-5 w-5" /></button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto">
          {loading && <p className="p-6 text-center text-sm text-obsidian-800/50">Searching…</p>}
          {!loading && debounced.length >= 2 && results.length === 0 && (
            <p className="p-6 text-center text-sm text-obsidian-800/60">No fragrances found for “{debounced}”.</p>
          )}
          {results.map((p) => (
            <Link key={p._id} to={`/product/${p.slug}`} onClick={() => { onClose(); setQ(''); }} className="flex items-center gap-4 border-b border-obsidian-900/5 px-5 py-3 hover:bg-cream-100">
              <div className="h-16 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-cream-200">
                {p.images?.[0] ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : <BottleArt accent={p.accent} label={p.name} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-xl">{p.name}</p>
                <p className="truncate text-xs text-obsidian-800/60">{p.category} · {p.family}</p>
              </div>
              <span className="text-sm font-medium text-gold-600">{formatPrice(minPrice(p))}</span>
            </Link>
          ))}
          {debounced.length < 2 && (
            <div className="p-6">
              <p className="mb-3 text-xs uppercase tracking-widest text-obsidian-800/50">Popular searches</p>
              <div className="flex flex-wrap gap-2">
                {['Oud', 'Rose', 'Sandalwood', 'Vanilla', 'Vetiver', 'Leather'].map((t) => (
                  <button key={t} onClick={() => setQ(t)} className="rounded-full border border-obsidian-900/15 px-4 py-1.5 text-sm hover:border-gold-500">{t}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
