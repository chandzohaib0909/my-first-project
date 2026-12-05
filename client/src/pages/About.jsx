import { Link } from 'react-router-dom';
import { Award, Flower2, Leaf, Recycle } from 'lucide-react';
import { usePageTitle } from '../hooks/useApi.js';
import BottleArt from '../components/BottleArt.jsx';
import { PageHeader, SectionHeading } from '../components/ui.jsx';

export default function About() {
  usePageTitle('Our Story');
  return (
    <>
      <PageHeader eyebrow="Maison Heritage" title="Crafting Emotion Through Rare Botanicals" subtitle="Where traditional French haute parfumerie meets modern minimalist restraint." />

      <section className="container-x grid items-center gap-12 py-16 lg:grid-cols-2">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-obsidian-900/10"><BottleArt accent="#8A5A12" label="Atelier Grasse" /></div>
        <div className="space-y-5 text-base font-light leading-relaxed text-obsidian-800/80">
          <p>Founded on the belief that perfume is invisible architecture, AURELIA builds each fragrance the way a couture house builds a garment: from exceptional raw materials, cut with restraint, and finished by hand.</p>
          <p>Every formula begins in our atelier in Grasse, the historic heart of French perfumery. Our perfumers work directly with growers — Damascus rose harvested at dawn, Cambodian oud aged for a decade, Tunisian neroli distilled within hours of picking.</p>
          <p>Each extrait is then macerated for ninety days in small batches before it is filtered, rested and bottled. We are in no hurry. Great scent cannot be rushed.</p>
          <div className="grid grid-cols-3 gap-6 border-t border-obsidian-900/10 pt-6">
            {[['100%', 'Cruelty-free & vegan'], ['Grasse', 'Formulated & bottled'], ['90 days', 'Maceration']].map(([a, b]) => (
              <div key={a}><span className="block font-serif text-3xl text-gold-600">{a}</span><span className="text-xs uppercase tracking-wider text-obsidian-800/70">{b}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-obsidian-900/10 bg-cream-200/60 py-16">
        <div className="container-x">
          <SectionHeading align="center" eyebrow="Our Principles" title="What we stand for" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Flower2, t: 'Rare materials', d: 'Sourced directly from growers and distilleries we have known for years.' },
              { icon: Leaf, t: 'Honest formulas', d: 'High-concentration extrait, free from fillers, dyes and animal-derived ingredients.' },
              { icon: Recycle, t: 'Made to refill', d: 'Heavyweight glass flacons designed for a lifetime of refills.' },
              { icon: Award, t: 'Artisan finish', d: 'Every bottle is inspected, numbered and boxed by hand.' },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="card p-7 text-center">
                <Icon className="mx-auto mb-4 h-7 w-7 text-gold-600" />
                <h3 className="mb-2 font-serif text-2xl">{t}</h3>
                <p className="text-sm font-light text-obsidian-800/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 text-center">
        <h2 className="font-serif text-4xl">Find your signature</h2>
        <p className="mx-auto mb-8 mt-3 max-w-md text-sm font-light text-obsidian-800/70">Visit our Paris boutique or explore the full collection online.</p>
        <div className="flex flex-wrap justify-center gap-4"><Link to="/shop" className="btn-dark">Shop Collections</Link><Link to="/contact" className="btn-outline">Visit the Boutique</Link></div>
      </section>
    </>
  );
}
