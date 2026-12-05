import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Instagram, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import { api } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export function NewsletterForm({ dark = true }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api.post('/newsletter', { email });
      toast.success(d.message);
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex w-full max-w-md gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email address"
        aria-label="Email address"
        className={`flex-1 rounded-xl border px-4 py-3 text-sm focus:border-gold-500 focus:outline-none ${dark ? 'border-cream-100/20 bg-obsidian-800 text-cream-100 placeholder:text-cream-100/40' : 'border-obsidian-900/15 bg-cream-50'}`}
      />
      <button disabled={busy} className="btn-gold px-5" aria-label="Subscribe">
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gold-500/20 bg-obsidian-900 text-cream-200/70">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <span className="font-serif text-3xl tracking-[0.2em] text-cream-100">AURELIA</span>
          <p className="mt-4 max-w-xs text-sm font-light leading-relaxed">
            Small-batch extrait de parfums, macerated and bottled by hand in Grasse. Designed to linger like a quiet memory.
          </p>
          <div className="mt-6 flex gap-3">
            {[Instagram, Twitter, Youtube].map((Icon, i) => (
              <a key={i} href="#" onClick={(e) => e.preventDefault()} aria-label="Social link" className="rounded-full border border-cream-100/20 p-2.5 hover:border-gold-400 hover:text-gold-400">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-cream-100">Shop</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-gold-400" to="/shop">All Fragrances</Link></li>
            <li><Link className="hover:text-gold-400" to="/shop?category=Women">For Her</Link></li>
            <li><Link className="hover:text-gold-400" to="/shop?category=Men">For Him</Link></li>
            <li><Link className="hover:text-gold-400" to="/shop?category=Unisex">Unisex</Link></li>
            <li><Link className="hover:text-gold-400" to="/shop?newArrival=true">New Arrivals</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h4 className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-cream-100">Maison</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-gold-400" to="/about">Our Story</Link></li>
            <li><Link className="hover:text-gold-400" to="/faq">FAQ</Link></li>
            <li><Link className="hover:text-gold-400" to="/shipping-returns">Shipping &amp; Returns</Link></li>
            <li><Link className="hover:text-gold-400" to="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-gold-400" to="/terms">Terms of Service</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h4 className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-cream-100">The Letter</h4>
          <p className="mb-4 text-sm font-light">Private releases, atelier notes and 10% off your first order.</p>
          <NewsletterForm />
          <ul className="mt-6 space-y-2 text-sm">
            <li className="flex items-center gap-2.5"><MapPin className="h-4 w-4 text-gold-500" /> 142 Rue Saint-Honoré, 75001 Paris</li>
            <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-gold-500" /> +33 1 42 68 55 00</li>
            <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-gold-500" /> concierge@aureliaparfums.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream-100/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-cream-200/50 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} AURELIA Maison de Parfum. All rights reserved.</p>
          <p>Fragrance is intended for external use only.</p>
        </div>
      </div>
    </footer>
  );
}
