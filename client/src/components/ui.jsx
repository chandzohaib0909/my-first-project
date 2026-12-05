import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Loader2, Star } from 'lucide-react';

export function Rating({ value = 0, count, size = 'sm' }) {
  const px = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Rated ${value} out of 5`}>
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={`${px} ${n <= Math.round(value) ? 'fill-gold-500 text-gold-500' : 'text-obsidian-900/20'}`} />
        ))}
      </span>
      {count !== undefined && <span className="text-xs text-obsidian-800/60">{value ? value.toFixed(1) : 'New'}{count ? ` (${count})` : ''}</span>}
    </span>
  );
}

export function Spinner({ className = '' }) {
  return <Loader2 className={`h-5 w-5 animate-spin text-gold-600 ${className}`} />;
}

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'left', action }) {
  return (
    <div className={`mb-10 flex flex-col gap-4 sm:flex-row sm:items-end ${align === 'center' ? 'items-center text-center sm:justify-center' : 'justify-between'}`}>
      <div className={align === 'center' ? 'mx-auto max-w-2xl' : ''}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="mt-2 font-serif text-4xl text-obsidian-900 sm:text-5xl">{title}</h2>
        {subtitle && <p className="mt-3 text-sm font-light text-obsidian-800/70">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <div className="border-b border-obsidian-900/10 bg-cream-50">
      <div className="container-x py-14 text-center">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="mt-2 font-serif text-4xl text-obsidian-900 sm:text-5xl">{title}</h1>
        {subtitle && <p className="mx-auto mt-3 max-w-xl text-sm font-light text-obsidian-800/70">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
      {Icon && <Icon className="mb-4 h-12 w-12 stroke-1 text-obsidian-800/30" />}
      <p className="font-serif text-2xl text-obsidian-900">{title}</p>
      {text && <p className="mt-2 max-w-sm text-sm font-light text-obsidian-800/60">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <p className="font-serif text-2xl text-obsidian-900">Something went astray</p>
      <p className="mt-2 text-sm text-obsidian-800/60">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline btn-sm mt-6">
          Try again
        </button>
      )}
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[4/5]" />
      <div className="space-y-3 p-6">
        <div className="skeleton h-6 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-3 w-full rounded" />
      </div>
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pagination">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} className="rounded-xl border border-obsidian-900/15 p-2.5 hover:border-gold-500 disabled:opacity-40" aria-label="Previous page">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - nums[i - 1] > 1 && <span className="text-obsidian-800/40">…</span>}
          <button
            onClick={() => onChange(n)}
            aria-current={n === page ? 'page' : undefined}
            className={`h-10 w-10 rounded-xl text-sm ${n === page ? 'bg-obsidian-900 text-cream-100' : 'border border-obsidian-900/15 hover:border-gold-500'}`}
          >
            {n}
          </button>
        </span>
      ))}
      <button disabled={page >= pages} onClick={() => onChange(page + 1)} className="rounded-xl border border-obsidian-900/15 p-2.5 hover:border-gold-500 disabled:opacity-40" aria-label="Next page">
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-obsidian-800/50">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-obsidian-900/60 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`my-8 w-full animate-fade-up rounded-2xl bg-cream-50 shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-center justify-between border-b border-obsidian-900/10 px-6 py-4">
          <h3 className="font-serif text-2xl">{title}</h3>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-cream-200" aria-label="Close">✕</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export const BackLink = ({ to, children }) => (
  <Link to={to} className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-obsidian-800/70 hover:text-gold-600">
    <ChevronLeft className="h-4 w-4" /> {children}
  </Link>
);
