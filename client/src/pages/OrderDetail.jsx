import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Package, Truck, XCircle } from 'lucide-react';
import { api } from '../api/client.js';
import { useFetch, usePageTitle } from '../hooks/useApi.js';
import { useToast } from '../context/ToastContext.jsx';
import BottleArt from '../components/BottleArt.jsx';
import { BackLink, ErrorState, PageLoader } from '../components/ui.jsx';
import { formatDate, formatMoneyExact, STATUS_STYLES } from '../utils/format.js';

const STEPS = ['processing', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const toast = useToast();
  const { data, loading, error, refetch, setData } = useFetch(`/orders/${id}`);
  const [busy, setBusy] = useState(false);
  const order = data?.order;
  usePageTitle(order ? `Order ${order.orderNumber}` : 'Order');

  // Returning from Stripe: confirm the payment even if the webhook is slow
  useEffect(() => {
    if (params.get('paid') && order && !order.isPaid && order.stripeSessionId) {
      api.post(`/orders/${id}/verify-payment`).then(setData).catch(() => {});
    }
  }, [params, order?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading && !data) return <PageLoader />;
  if (error) return <div className="container-x py-16"><ErrorState message={error.message} onRetry={refetch} /></div>;
  if (!order) return null;

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    setBusy(true);
    try {
      setData(await api.put(`/orders/${id}/cancel`));
      toast.success('Order cancelled');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const stepIndex = STEPS.indexOf(order.status);
  const justPlaced = params.get('placed') || params.get('paid');
  const a = order.shippingAddress;

  return (
    <div className="container-x py-12">
      <BackLink to="/account/orders">All orders</BackLink>

      {justPlaced && order.status !== 'cancelled' && (
        <div className="mt-6 rounded-2xl border border-gold-500/30 bg-obsidian-900 p-8 text-center text-cream-100">
          <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-gold-400" />
          <h1 className="font-serif text-4xl">Thank you, {a.fullName.split(' ')[0]}.</h1>
          <p className="mt-2 text-sm font-light text-cream-200/80">Your order has been received and is being prepared in our atelier.</p>
        </div>
      )}
      {params.get('cancelled') && !order.isPaid && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Payment was not completed. You can cancel this order or contact our concierge to retry.</div>
      )}

      <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Order</p>
          <h2 className="font-serif text-4xl">{order.orderNumber}</h2>
          <p className="mt-1 text-sm text-obsidian-800/60">Placed {formatDate(order.createdAt)}</p>
        </div>
        <span className={`badge ${STATUS_STYLES[order.status]}`}>{order.status}</span>
      </div>

      {order.status !== 'cancelled' && order.status !== 'pending' && (
        <ol className="mt-10 grid grid-cols-3 gap-2" aria-label="Order progress">
          {STEPS.map((s, i) => (
            <li key={s} className="text-center">
              <div className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full ${i <= stepIndex ? 'bg-obsidian-900 text-cream-100' : 'bg-cream-200 text-obsidian-800/40'}`}>
                {s === 'processing' ? <Package className="h-5 w-5" /> : s === 'shipped' ? <Truck className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
              </div>
              <p className={`text-xs uppercase tracking-widest ${i <= stepIndex ? 'font-medium' : 'text-obsidian-800/40'}`}>{s}</p>
            </li>
          ))}
        </ol>
      )}
      {order.status === 'cancelled' && <p className="mt-8 flex items-center gap-2 text-sm text-red-700"><XCircle className="h-5 w-5" /> This order was cancelled.</p>}
      {order.trackingNumber && <p className="mt-6 text-sm">Tracking number: <strong>{order.trackingNumber}</strong></p>}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="card divide-y divide-obsidian-900/10">
          {order.items.map((i) => (
            <div key={`${i.product}:${i.ml}`} className="flex items-center gap-4 p-4">
              <Link to={`/product/${i.slug}`} className="h-20 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-cream-200">{i.image ? <img src={i.image} alt="" className="h-full w-full object-cover" /> : <BottleArt accent={i.accent} label={i.name} ml={i.ml} />}</Link>
              <div className="min-w-0 flex-1"><p className="font-serif text-xl">{i.name}</p><p className="text-xs text-obsidian-800/60">{i.ml}ml × {i.qty}</p></div>
              <span className="text-sm font-medium">{formatMoneyExact(i.price * i.qty)}</span>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="card space-y-2 p-6 text-sm">
            <h3 className="mb-2 font-serif text-xl">Summary</h3>
            <div className="flex justify-between"><span>Subtotal</span><span>{formatMoneyExact(order.itemsPrice)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {order.couponCode && `(${order.couponCode})`}</span><span>−{formatMoneyExact(order.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{order.shippingPrice ? formatMoneyExact(order.shippingPrice) : 'Complimentary'}</span></div>
            {order.taxPrice > 0 && <div className="flex justify-between"><span>Tax</span><span>{formatMoneyExact(order.taxPrice)}</span></div>}
            <div className="flex justify-between border-t border-obsidian-900/10 pt-3 font-serif text-xl"><span>Total</span><span>{formatMoneyExact(order.total)}</span></div>
            <p className="pt-2 text-xs text-obsidian-800/60">{order.paymentMethod === 'card' ? 'Card payment' : 'Pay on delivery'} · {order.isPaid ? `Paid ${formatDate(order.paidAt)}` : 'Awaiting payment'}</p>
          </div>

          <div className="card p-6 text-sm">
            <h3 className="mb-2 font-serif text-xl">Delivering to</h3>
            <p className="leading-relaxed text-obsidian-800/80">
              {a.fullName}<br />{a.line1}{a.line2 && <>, {a.line2}</>}<br />{a.city}{a.state && `, ${a.state}`} {a.postalCode}<br />{a.country}
              {a.phone && <><br />{a.phone}</>}
            </p>
            {order.giftWrap && <p className="mt-3 text-xs text-gold-700">🎁 Gift wrapped</p>}
          </div>

          {['pending', 'processing'].includes(order.status) && !order.isPaid && (
            <button onClick={cancel} disabled={busy} className="btn-outline w-full">Cancel order</button>
          )}
        </div>
      </div>
    </div>
  );
}
