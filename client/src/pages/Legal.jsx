import { usePageTitle } from '../hooks/useApi.js';
import { PageHeader } from '../components/ui.jsx';

// NOTE: placeholder copy — have it reviewed by a lawyer for your jurisdiction before launch.
const PAGES = {
  shipping: {
    title: 'Shipping & Returns',
    body: [
      ['Processing', 'Orders are prepared and dispatched within 1–2 business days. You will receive a tracking number by email as soon as your parcel ships.'],
      ['Delivery', 'Express delivery typically takes 2–4 business days in Europe and North America, and 4–7 business days to the rest of the world. Orders above the free-shipping threshold ship complimentary; otherwise a flat rate applies at checkout.'],
      ['Duties & taxes', 'International orders may be subject to import duties or taxes charged by your local customs authority. These are the responsibility of the recipient.'],
      ['Returns', 'Unopened products in their original packaging may be returned within 14 days of delivery for a full refund of the item price. Opened fragrance cannot be returned unless faulty or damaged on arrival.'],
      ['Damaged items', 'If your order arrives damaged, contact our concierge within 7 days with photos and we will replace it at no charge.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      ['What we collect', 'We collect the information you provide when you create an account, place an order, subscribe to our newsletter or contact us: your name, email, delivery address, phone number and order history.'],
      ['How we use it', 'To fulfil and deliver orders, provide customer support, prevent fraud and — only with your consent — to send occasional marketing emails. You can unsubscribe at any time.'],
      ['Payments', 'Card payments are processed by Stripe. We never see or store your full card number.'],
      ['Cookies', 'We use a secure, essential cookie to keep you signed in. We store your bag and wishlist locally in your browser.'],
      ['Your rights', 'You may request access to, correction of or deletion of your personal data at any time by contacting concierge@aureliaparfums.com.'],
    ],
  },
  terms: {
    title: 'Terms of Service',
    body: [
      ['Using this site', 'By using this website and placing an order you agree to these terms. Please read them carefully.'],
      ['Orders & pricing', 'All prices are shown in US dollars. We reserve the right to refuse or cancel an order — for example in the event of a pricing error or stock shortage — in which case you will be refunded in full.'],
      ['Product information', 'We take care to describe and photograph our fragrances accurately, but scent perception is personal and may vary from skin to skin.'],
      ['Intellectual property', 'All content on this site, including text, imagery and the AURELIA name, is the property of AURELIA Maison de Parfum and may not be reproduced without permission.'],
      ['Liability', 'To the fullest extent permitted by law, our liability is limited to the value of the goods purchased.'],
    ],
  },
};

export default function Legal({ page }) {
  const content = PAGES[page];
  usePageTitle(content.title);
  return (
    <>
      <PageHeader eyebrow="Maison" title={content.title} subtitle={`Last updated ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`} />
      <div className="container-x max-w-3xl py-14">
        <div className="prose-lux">
          {content.body.map(([h, p]) => (
            <section key={h}><h2>{h}</h2><p>{p}</p></section>
          ))}
        </div>
      </div>
    </>
  );
}
