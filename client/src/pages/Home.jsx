import { Link } from 'react-router-dom';
import { ArrowRight, Droplets, Leaf, PackageCheck, Quote, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useFetch, usePageTitle } from '../hooks/useApi.js';
import ProductCard from '../components/ProductCard.jsx';
import BottleArt from '../components/BottleArt.jsx';
import { ErrorState, ProductSkeleton, SectionHeading } from '../components/ui.jsx';
import { NewsletterForm } from '../components/Footer.jsx';

const testimonials = [
  { quote: "L'Or Noir is the only fragrance strangers ask me about. Twelve hours later, it is still there — warm, dark, impeccable.", name: 'Isabelle M.', place: 'Paris' },
  { quote: 'The packaging alone felt like a gift. The scent is even better. Velours de Rose is my new everyday luxury.', name: 'Sophia K.', place: 'London' },
  { quote: "I have owned niche perfumes from every major house. Bois d'Argent sits comfortably among the very best.", name: 'Daniel R.', place: 'New York' },
];

const notes = ['Cambodian Oud', 'Damask Rose', 'Australian Sandalwood', 'Persian Saffron', 'Tuscan Leather', 'Tunisian Neroli', 'Haitian Vetiver', 'Madagascan Vanilla', 'Omani Frankincense', 'Egyptian Jasmine'];

export default function Home() {
  usePageTitle('');
  const featured = useFetch('/products', { featured: 'true', limit: 3 });
  const arrivals = useFetch('/products', { newArrival: 'true', limit: 4 });

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-obsidian-900 text-cream-100">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[600px] w-[600px] rounded-full bg-gold-500/10 blur-3xl" />
        <div className="container-x grid items-center gap-12 py-20 md:py-28 lg:grid-cols-12 lg:py-32">
          <div className="z-10 space-y-6 lg:col-span-7">
            <p className="animate-fade-up text-xs font-medium uppercase tracking-[0.3em] text-gold-500">The Winter Reserve &bull; 2026</p>
            <h1 className="animate-fade-up font-serif text-5xl font-normal leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Captured Essence of <span className="italic text-gold-400">Pure Gold</span> &amp; Oud.
            </h1>
            <p className="max-w-xl text-base font-light leading-relaxed text-cream-200/80 sm:text-lg">
              Small-batch botanical extrait de parfums crafted in Grasse. Designed to linger on skin like a quiet memory.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/shop" className="btn-gold">Explore Collections</Link>
              <Link to="/about" className="btn-ghost">The Atelier</Link>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-3 pt-6 text-xs uppercase tracking-widest text-cream-200/60">
              <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-gold-500" /> Worldwide Express</span>
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold-500" /> Authenticity Guaranteed</span>
              <span className="flex items-center gap-2"><Leaf className="h-4 w-4 text-gold-500" /> Vegan &amp; Cruelty-Free</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold-500/30 bg-obsidian-800 shadow-2xl">
              <div className="h-full w-full animate-float"><BottleArt dark accent="#B07A1C" label="L'Or Noir" ml={100} /></div>
              <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-gold-500/20 bg-obsidian-900/85 p-4 backdrop-blur-md">
                <span className="block text-[10px] uppercase tracking-widest text-gold-400">Signature Scent</span>
                <span className="font-serif text-xl">L'Or Noir &mdash; Extrait de Parfum</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ingredient marquee */}
      <div className="overflow-hidden border-b border-obsidian-900/10 bg-cream-50 py-4" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap font-serif text-xl italic text-obsidian-800/70">
          {[...notes, ...notes].map((n, i) => (
            <span key={i} className="flex items-center gap-12">{n}<span className="text-gold-500">✦</span></span>
          ))}
        </div>
      </div>

      {/* Featured */}
      <section className="container-x py-20">
        <SectionHeading
          eyebrow="Curated Selection"
          title="Featured Creations"
          action={<Link to="/shop" className="flex items-center gap-2 border-b border-obsidian-900 pb-1 text-xs font-medium uppercase tracking-[0.2em] hover:border-gold-600 hover:text-gold-600">View All Scents <ArrowRight className="h-4 w-4" /></Link>}
        />
        {featured.error ? (
          <ErrorState message={featured.error.message} onRetry={featured.refetch} />
        ) : (
          <div className="grid gap-8 md:grid-cols-3">
            {featured.loading || !featured.data
              ? [0, 1, 2].map((i) => <ProductSkeleton key={i} />)
              : featured.data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* Shop by gender */}
      <section className="container-x pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { label: 'For Her', cat: 'Women', accent: '#C2587A', copy: 'Florals, blooms and soft musks' },
            { label: 'Unisex', cat: 'Unisex', accent: '#C5A059', copy: 'Resins, woods and quiet amber' },
            { label: 'For Him', cat: 'Men', accent: '#6F8591', copy: 'Leather, vetiver and smoke' },
          ].map((c) => (
            <Link key={c.cat} to={`/shop?category=${c.cat}`} className="group relative block aspect-[5/4] overflow-hidden rounded-2xl bg-obsidian-900">
              <div className="absolute inset-0 opacity-70 transition-transform duration-700 group-hover:scale-105"><BottleArt dark accent={c.accent} label="" /></div>
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-900 via-obsidian-900/30 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-cream-100">
                <p className="font-serif text-3xl">{c.label}</p>
                <p className="mt-1 flex items-center justify-between text-xs uppercase tracking-widest text-cream-200/70">{c.copy} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section className="border-y border-obsidian-900/10 bg-cream-200/60 py-16">
        <div className="container-x grid gap-8 text-center md:grid-cols-3">
          {[
            { icon: Droplets, title: '30% Perfume Oil', text: 'True Extrait concentration ensuring 14+ hours of intimate longevity.' },
            { icon: Sparkles, title: 'Macerated 90 Days', text: 'Aged in small batches to harmonize rare resins, woods, and florals.' },
            { icon: PackageCheck, title: 'Refillable Flacons', text: 'Heavyweight bespoke glass designed for lifelong refills at our boutiques.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-obsidian-900/5 bg-cream-50/70 p-8">
              <Icon className="mx-auto mb-4 h-7 w-7 text-gold-600" />
              <h3 className="mb-2 font-serif text-2xl">{title}</h3>
              <p className="text-sm font-light text-obsidian-800/70">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      {arrivals.data?.products?.length > 0 && (
        <section className="container-x py-20">
          <SectionHeading eyebrow="Just Arrived" title="New in the Maison" subtitle="The latest chapters from our Grasse atelier." />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {arrivals.data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* Story */}
      <section className="bg-obsidian-900 py-20 text-cream-100">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-gold-500/20"><BottleArt dark accent="#8A5A12" label="Atelier Grasse" /></div>
          <div className="space-y-6">
            <span className="eyebrow !text-gold-500">Maison Heritage</span>
            <h2 className="font-serif text-4xl leading-tight sm:text-5xl">Perfume is invisible architecture.</h2>
            <p className="font-light leading-relaxed text-cream-200/80">
              Founded on the belief that scent is built, not sprayed, AURELIA bridges traditional French haute parfumerie with modern restraint — rare materials, honest formulas, and nothing that does not earn its place.
            </p>
            <Link to="/about" className="btn-gold">Read Our Story</Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-x py-20">
        <SectionHeading align="center" eyebrow="Kind Words" title="Worn & Loved Worldwide" />
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="card p-8">
              <Quote className="mb-4 h-6 w-6 text-gold-500" />
              <blockquote className="font-serif text-xl leading-snug">{t.quote}</blockquote>
              <figcaption className="mt-6 text-xs uppercase tracking-widest text-obsidian-800/60">{t.name} — {t.place}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-t border-obsidian-900/10 bg-cream-200/60 py-16">
        <div className="container-x flex flex-col items-center text-center">
          <span className="eyebrow">The Letter</span>
          <h2 className="mt-2 font-serif text-4xl">Join the Maison, receive 10% off</h2>
          <p className="mb-6 mt-3 max-w-lg text-sm font-light text-obsidian-800/70">Be first to hear about private releases and limited editions. No noise, only notes.</p>
          <NewsletterForm dark={false} />
        </div>
      </section>
    </>
  );
}
