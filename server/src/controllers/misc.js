import { z } from 'zod';
import mongoose from 'mongoose';
import { Coupon, Message, Subscriber } from '../models/Misc.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';
import { resolveCoupon, shopConfig } from '../services/pricing.js';
import { getStripe, stripeEnabled } from '../services/stripe.js';
import { env } from '../config/env.js';
import { markPaid } from './orders.js';

/* ------------------------------ public ------------------------------ */

export const getConfig = (_req, res) => res.json({ ...shopConfig(), stripeEnabled: stripeEnabled() });

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  subject: z.string().trim().max(150).optional().default(''),
  message: z.string().trim().min(10, 'Please write a little more').max(4000),
});

export const sendMessage = asyncHandler(async (req, res) => {
  await Message.create(req.body);
  res.status(201).json({ message: 'Thank you. Our concierge will reply within 24 hours.' });
});

export const newsletterSchema = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email address') });

export const subscribe = asyncHandler(async (req, res) => {
  await Subscriber.updateOne({ email: req.body.email }, { $setOnInsert: { email: req.body.email } }, { upsert: true });
  res.status(201).json({ message: 'Welcome to the Maison. Your 10% code: WELCOME10' });
});

export const validateCoupon = asyncHandler(async (req, res) => {
  const subtotal = Number(req.body.subtotal) || 0;
  const { coupon, discount } = await resolveCoupon(req.body.code || '', subtotal);
  res.json({ code: coupon.code, description: coupon.description, discount });
});

/** Stripe webhook — mounted with a raw body parser in app.js. */
export const stripeWebhook = asyncHandler(async (req, res) => {
  const stripe = await getStripe();
  if (!stripe || !env.stripeWebhookSecret) return res.status(200).json({ received: false });
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], env.stripeWebhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook signature verification failed: ${err.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const order = await Order.findById(session.metadata?.orderId);
    if (order && session.payment_status === 'paid') await markPaid(order);
  }
  res.json({ received: true });
});

/* ------------------------------ admin ------------------------------ */

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(30).toUpperCase(),
  description: z.string().trim().max(200).optional(),
  type: z.enum(['percent', 'fixed']),
  value: z.coerce.number().min(0),
  minSubtotal: z.coerce.number().min(0).default(0),
  expiresAt: z.union([z.string().datetime({ offset: true }), z.string().length(0), z.null()]).optional(),
  usageLimit: z.coerce.number().int().min(0).default(0),
  active: z.boolean().default(true),
});

const normalizeCoupon = (body) => ({ ...body, expiresAt: body.expiresAt ? new Date(body.expiresAt) : null });

export const listCoupons = asyncHandler(async (_req, res) => {
  res.json({ coupons: await Coupon.find().sort({ createdAt: -1 }) });
});

export const createCoupon = asyncHandler(async (req, res) => {
  res.status(201).json({ coupon: await Coupon.create(normalizeCoupon(req.body)) });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, normalizeCoupon(req.body), { new: true, runValidators: true });
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  res.json({ coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ message: 'Coupon deleted' });
});

export const listMessages = asyncHandler(async (_req, res) => {
  res.json({ messages: await Message.find().sort({ createdAt: -1 }).limit(200) });
});

export const toggleMessageRead = asyncHandler(async (req, res) => {
  const msg = await Message.findById(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found');
  msg.read = !msg.read;
  await msg.save();
  res.json({ message: msg });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  await Message.findByIdAndDelete(req.params.id);
  res.json({ message: 'Message deleted' });
});

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(200);
  res.json({ users: users.map((u) => u.toSafeJSON()) });
});

export const setUserRole = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid user');
  if (String(req.user._id) === req.params.id) throw new ApiError(400, 'You cannot change your own role');
  const role = req.body.role === 'admin' ? 'admin' : 'user';
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user: user.toSafeJSON() });
});

export const dashboardStats = asyncHandler(async (_req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const revenueMatch = { status: { $ne: 'cancelled' }, $or: [{ isPaid: true }, { paymentMethod: 'cod' }] };

  const [
    totals,
    orderCount,
    userCount,
    productCount,
    unreadMessages,
    daily,
    byStatus,
    topProducts,
    lowStock,
    recentOrders,
  ] = await Promise.all([
    Order.aggregate([{ $match: revenueMatch }, { $group: { _id: null, revenue: { $sum: '$total' }, count: { $sum: 1 } } }]),
    Order.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Message.countDocuments({ read: false }),
    Order.aggregate([
      { $match: { ...revenueMatch, createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          units: { $sum: '$items.qty' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
    Product.aggregate([
      { $unwind: '$sizes' },
      { $match: { 'sizes.stock': { $lte: 5 } } },
      { $project: { name: 1, slug: 1, ml: '$sizes.ml', stock: '$sizes.stock' } },
      { $sort: { stock: 1 } },
      { $limit: 8 },
    ]),
    Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(6),
  ]);

  // Fill in days without sales so the chart has no gaps
  const dayMap = new Map(daily.map((d) => [d._id, d]));
  const series = [];
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    series.push({ date: key, revenue: dayMap.get(key)?.revenue || 0, orders: dayMap.get(key)?.orders || 0 });
  }

  const revenue = totals[0]?.revenue || 0;
  const paidOrders = totals[0]?.count || 0;

  res.json({
    revenue,
    orderCount,
    userCount,
    productCount,
    unreadMessages,
    averageOrderValue: paidOrders ? revenue / paidOrders : 0,
    series,
    byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    topProducts,
    lowStock,
    recentOrders,
  });
});
