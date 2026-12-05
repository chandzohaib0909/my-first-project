import { env } from '../config/env.js';

let client = null;

export const stripeEnabled = () => Boolean(env.stripeSecretKey);

/** Lazily loads Stripe so the app boots fine when payments are not configured. */
export async function getStripe() {
  if (!stripeEnabled()) return null;
  if (!client) {
    const { default: Stripe } = await import('stripe');
    client = new Stripe(env.stripeSecretKey);
  }
  return client;
}

const cents = (amount) => Math.round(amount * 100);

export async function createCheckoutSession(order) {
  const stripe = await getStripe();
  const line_items = order.items.map((item) => ({
    quantity: item.qty,
    price_data: {
      currency: env.currency,
      unit_amount: cents(item.price),
      product_data: { name: `${item.name} — ${item.ml}ml` },
    },
  }));
  if (order.shippingPrice > 0) {
    line_items.push({
      quantity: 1,
      price_data: { currency: env.currency, unit_amount: cents(order.shippingPrice), product_data: { name: 'Shipping' } },
    });
  }
  if (order.taxPrice > 0) {
    line_items.push({
      quantity: 1,
      price_data: { currency: env.currency, unit_amount: cents(order.taxPrice), product_data: { name: 'Tax' } },
    });
  }

  const params = {
    mode: 'payment',
    line_items,
    customer_email: order.email,
    client_reference_id: String(order._id),
    metadata: { orderId: String(order._id), orderNumber: order.orderNumber },
    success_url: `${env.clientUrl}/order/${order._id}?paid=1`,
    cancel_url: `${env.clientUrl}/order/${order._id}?cancelled=1`,
  };

  if (order.discount > 0) {
    const coupon = await stripe.coupons.create({
      amount_off: cents(order.discount),
      currency: env.currency,
      duration: 'once',
      name: order.couponCode || 'Discount',
    });
    params.discounts = [{ coupon: coupon.id }];
  }

  return stripe.checkout.sessions.create(params);
}
