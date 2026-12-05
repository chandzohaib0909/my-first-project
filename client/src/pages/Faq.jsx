import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { usePageTitle } from '../hooks/useApi.js';
import { PageHeader } from '../components/ui.jsx';

const FAQS = [
  ['What is the difference between Extrait, Eau de Parfum and Eau de Toilette?', 'It is the concentration of perfume oil. Our Extrait de Parfum contains around 30% oil for the longest wear (12–14+ hours); Eau de Parfum around 18–20% (6–9 hours); Eau de Toilette around 10% for a lighter, fresher impression.'],
  ['How do I choose a fragrance?', 'Start with the olfactory family you already enjoy — florals, woods, oriental, fresh, leather or gourmand — then read the top, heart and base notes on each product page. Our concierge is also happy to recommend something personally.'],
  ['How long will my order take to arrive?', 'Orders ship within 1–2 business days. Express delivery typically takes 2–4 business days in Europe and North America, and 4–7 business days elsewhere.'],
  ['Do you offer free shipping?', 'Yes — all orders above the free-shipping threshold shown in your bag ship complimentary worldwide.'],
  ['Can I return a fragrance?', 'Unopened items in original packaging can be returned within 14 days of delivery for a full refund. Because fragrance is a personal product, opened bottles cannot be returned unless faulty.'],
  ['Are your products vegan and cruelty-free?', 'Yes. Every AURELIA fragrance is vegan and never tested on animals.'],
  ['Are the flacons refillable?', 'Our 100ml flacons are designed for refills, available at our Paris boutique and, soon, by mail.'],
  ['How should I store my perfume?', 'Keep it in its box in a cool, dark place away from direct sunlight and humidity — not in the bathroom. Stored well, an extrait will stay beautiful for years.'],
];

export default function Faq() {
  usePageTitle('FAQ');
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHeader eyebrow="Help" title="Frequently Asked Questions" />
      <div className="container-x max-w-3xl py-14">
        <div className="divide-y divide-obsidian-900/10 rounded-2xl border border-obsidian-900/10 bg-cream-50">
          {FAQS.map(([q, a], i) => (
            <div key={q}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 p-6 text-left">
                <span className="font-serif text-xl">{q}</span>
                <ChevronDown className={`h-5 w-5 flex-shrink-0 text-gold-600 transition-transform ${open === i ? 'rotate-180' : ''}`} />
              </button>
              {open === i && <p className="animate-fade-in px-6 pb-6 text-sm font-light leading-relaxed text-obsidian-800/80">{a}</p>}
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-obsidian-800/70">Still need help? <Link to="/contact" className="underline hover:text-gold-600">Contact our concierge</Link></p>
      </div>
    </>
  );
}
