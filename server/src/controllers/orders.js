import { z } from 'zod';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { Coupon } from '../models/Misc.js';
import { ApiError, asyncHandler, orderNumber } from '../utils/helpers.js';
import { computeTotals, resolveCoupon } from '../services/pricing.js';
import { createCheckoutSession, getStripe, stripeEnabled } from '../services/stripe.js';

export const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        ml: z.coerce.number().int().min(1),
        qty: z.coerce.number().int().min(1).max(10),
      })
    )
    .min(1, 'Your bag is empty')
    .max(30),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(100),
    phone: z.string().trim().max(30).optional().default(''),
    line1: z.string().trim().min(3, 'Address is required').max(150),
    line2: z.string().trim().max(150).optional().default(''),
    city: z.string().trim().min(2, 'City is required').max(80),
    state: z.string().trim().max(80).optional().default(''),
    postalCode: z.string().trim().min(2, 'Postal code is required').max(20),
    country: z.string().trim().min(2, 'Country is required').max(80),
  }),
  paymentMethod: z.enum(['card', 'cod']),
  couponCode: z.string().trim().max(40).optional(),
  giftWrap: z.boolean().optional().default(false),
  notes: z.string().trim().max(500).optional().default(''),
});

export const statusSchema = z.object({
  status: z.enum(['processing', 'shipped', 'delivered', 'cancelled']),
  trackingNumber: z.string().trim().max(80).optional(),
});

/** Puts reserved stock back (used on cancellation and on failed order creation). */
async function restock(items) {
  await Promise.all(
    items.map((i) =>
      Product.updateOne(
        { _id: i.product, 'sizes.ml': i.ml },
        { $inc: { 'sizes.$.stock': i.qty, sold: -i.qty } }
      )
    )
  );
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode, giftWrap, notes } = req.body;

  if (paymentMethod === 'card' && !stripeEnabled()) {
    throw new ApiError(400, 'Card payments are not available right now. Please choose Pay on Delivery.');
  }

  // Merge duplicate lines, then load authoritative product data
  const merged = new Map();
  for (const line of items) {
    if (!mongoose.isValidObjectId(line.productId)) throw new ApiError(400, 'Invalid item in bag');
    const key = `${line.productId}:${line.ml}`;
    const current = merged.get(key);
    merged.set(key, current ? { ...current, qty: current.qty + line.qty } : line);
  }

  const lines = [...merged.values()];
  const products = await Product.find({ _id: { $in: lines.map((l) => l.productId) }, active: true });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = lines.map((line) => {
    const product = byId.get(line.productId);
    if (!product) throw new ApiError(400, 'An item in your bag is no longer available');
    const size = product.sizes.find((s) => s.ml === line.ml);
    if (!size) throw new ApiError(400, `${product.name} is not available in ${line.ml}ml`);
    return {
      product: product._id,
      name: product.name,
      slug: product.slug,
      accent: product.accent,
      image: product.images?.[0] || '',
      ml: size.ml,
      price: size.price, // never trust client prices
      qty: line.qty,
    };
  });

  const itemsPrice = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  let discount = 0;
  let coupon = null;
  if (couponCode) ({ coupon, discount } = await resolveCoupon(couponCode, itemsPrice));
  const totals = computeTotals(itemsPrice, discount);

  // Reserve stock atomically, line by line, rolling back on failure
  const reserved = [];
  try {
    for (const item of orderItems) {
      // eslint-disable-next-line no-await-in-loop
      const result = await Product.updateOne(
        { _id: item.product, sizes: { $elemMatch: { ml: item.ml, stock: { $gte: item.qty } } } },
        { $inc: { 'sizes.$.stock': -item.qty, sold: item.qty } }
      );
      if (result.modifiedCount === 0) throw new ApiError(409, `Sorry, ${item.name} (${item.ml}ml) is out of stock`);
      reserved.push(item);
    }
  } catch (err) {
    await restock(reserved);
    throw err;
  }

  let order;
  try {
    order = await Order.create({
      orderNumber: orderNumber(),
      user: req.user._id,
      email: req.user.email,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      giftWrap,
      notes,
      couponCode: coupon?.code,
      status: paymentMethod === 'card' ? 'pending' : 'processing',
      ...totals,
    });
  } catch (err) {
    await restock(reserved);
    throw err;
  }

  if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { used: 1 } });

  // Remember the address for next time
  if (!req.user.address?.line1) {
    req.user.address = shippingAddress;
    await req.user.save();
  }

  let checkoutUrl = null;
  if (paymentMethod === 'card') {
    try {
      const session = await createCheckoutSession(order);
      order.stripeSessionId = session.id;
      await order.save();
      checkoutUrl = session.url;
    } catch (err) {
      console.error('Stripe session failed:', err.message);
      order.status = 'cancelled';
      order.cancelledAt = new Date();
      await order.save();
      await restock(order.items);
      throw new ApiError(502, 'We could not start the card payment. Please try again or pay on delivery.');
    }
  }

  res.status(201).json({ order, checkoutUrl });
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

const loadOwnedOrder = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'This order belongs to another account');
  }
  return order;
};

export const getOrder = asyncHandler(async (req, res) => {
  res.json({ order: await loadOwnedOrder(req) });
});

/** Confirms a Stripe payment directly (works even if the webhook has not fired yet). */
export const verifyPayment = asyncHandler(async (req, res) => {
  const order = await loadOwnedOrder(req);
  if (order.isPaid || !order.stripeSessionId) return res.json({ order });
  const stripe = await getStripe();
  if (stripe) {
    const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
    if (session.payment_status === 'paid') await markPaid(order);
  }
  res.json({ order });
});

export async function markPaid(order) {
  if (order.isPaid) return order;
  order.isPaid = true;
  order.paidAt = new Date();
  if (order.status === 'pending') order.status = 'processing';
  return order.save();
}

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await loadOwnedOrder(req);
  if (!['pending', 'processing'].includes(order.status)) {
    throw new ApiError(400, 'This order can no longer be cancelled online. Please contact our concierge.');
  }
  if (order.isPaid) throw new ApiError(400, 'Paid orders must be cancelled through our concierge so we can refund you.');
  order.status = 'cancelled';
  order.cancelledAt = new Date();
  await order.save();
  await restock(order.items);
  res.json({ order });
});

/* ------------------------------ admin ------------------------------ */

export const adminListOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
  const filter = {};
  if (req.query.status) filter.status = String(req.query.status);
  if (req.query.q) filter.orderNumber = new RegExp(String(req.query.q).replace(/[^\w-]/g, ''), 'i');
  const [total, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);
  res.json({ orders, page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

export const adminUpdateOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  const { status, trackingNumber } = req.body;

  if (order.status === 'cancelled' && status !== 'cancelled') {
    throw new ApiError(400, 'Cancelled orders cannot be reopened');
  }
  if (status === 'cancelled' && order.status !== 'cancelled') {
    order.cancelledAt = new Date();
    await restock(order.items);
  }
  if (status === 'shipped' && !order.shippedAt) order.shippedAt = new Date();
  if (status === 'delivered') {
    order.deliveredAt = new Date();
    if (!order.shippedAt) order.shippedAt = new Date();
    if (order.paymentMethod === 'cod' && !order.isPaid) {
      order.isPaid = true;
      order.paidAt = new Date();
    }
  }
  order.status = status;
  if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
  await order.save();
  res.json({ order });
});
