import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../api/client.js';
import { usePageTitle } from '../hooks/useApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Field, PageHeader } from '../components/ui.jsx';

export default function Contact() {
  usePageTitle('Contact');
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/contact', form);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Concierge" title="Get in Touch" subtitle="For bespoke fragrance consultations, private orders, or boutique inquiries." />
      <div className="container-x py-14">
        <div className="card grid gap-10 p-8 shadow-sm sm:p-10 md:grid-cols-12">
          <div className="space-y-6 border-b border-obsidian-900/10 pb-8 md:col-span-5 md:border-b-0 md:border-r md:pb-0 md:pr-8">
            <div>
              <h2 className="mb-2 font-serif text-2xl">Flagship Boutique</h2>
              <p className="flex gap-3 text-sm leading-relaxed text-obsidian-800/70"><MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gold-600" /> 142 Rue Saint-Honoré<br />75001 Paris, France</p>
            </div>
            <div><h3 className="mb-1 text-xs font-semibold uppercase tracking-widest text-gold-600">Hours</h3><p className="flex gap-3 text-sm text-obsidian-800/70"><Clock className="mt-0.5 h-4 w-4 text-gold-600" /> Mon – Sat: 10:00 AM – 7:00 PM</p></div>
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-widest text-gold-600">Direct Line</h3>
              <p className="flex gap-3 text-sm text-obsidian-800/70"><Mail className="h-4 w-4 text-gold-600" /> concierge@aureliaparfums.com</p>
              <p className="mt-1 flex gap-3 text-sm text-obsidian-800/70"><Phone className="h-4 w-4 text-gold-600" /> +33 1 42 68 55 00</p>
            </div>
          </div>

          {sent ? (
            <div className="flex flex-col items-center justify-center py-10 text-center md:col-span-7">
              <CheckCircle2 className="mb-4 h-12 w-12 text-gold-500" />
              <h2 className="font-serif text-3xl">Message received</h2>
              <p className="mt-2 text-sm text-obsidian-800/70">Thank you. Our concierge will respond within 24 hours.</p>
              <button onClick={() => setSent(false)} className="btn-outline btn-sm mt-6">Send another</button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4 md:col-span-7">
              {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name"><input className="field" required minLength={2} value={form.name} onChange={set('name')} placeholder="Camille Laurent" /></Field>
                <Field label="Email address"><input className="field" type="email" required value={form.email} onChange={set('email')} placeholder="camille@example.com" /></Field>
              </div>
              <Field label="Subject"><input className="field" value={form.subject} onChange={set('subject')} placeholder="Order, consultation, press…" /></Field>
              <Field label="Inquiry"><textarea className="field" rows={5} required minLength={10} value={form.message} onChange={set('message')} placeholder="How may our fragrance specialists assist you?" /></Field>
              <button disabled={busy} className="btn-dark w-full">{busy ? 'Sending…' : 'Send Message'}</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
