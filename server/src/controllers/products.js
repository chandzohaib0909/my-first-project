import { z } from 'zod';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { ApiError, asyncHandler, escapeRegex, slugify } from '../utils/helpers.js';

const stringList = z.array(z.string().trim().min(1)).default([]);

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(200).optional(),
  description: z.string().trim().min(10).max(4000),
  category: z.enum(['Unisex', 'Women', 'Men']),
  family: z.string().trim().max(60).optional(),
  concentration: z.enum(['Extrait de Parfum', 'Eau de Parfum', 'Eau de Toilette']).default('Eau de Parfum'),
  notes: z
    .object({ top: stringList, heart: stringList, base: stringList })
    .default({ top: [], heart: [], base: [] }),
  sizes: z
    .array(
      z.object({
        ml: z.coerce.number().int().min(1),
        price: z.coerce.number().min(0),
        stock: z.coerce.number().int().min(0),
      })
    )
    .min(1, 'Add at least one size'),
  images: stringList,
  accent: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Accent must be a hex colour').default('#C5A059'),
  longevity: z.coerce.number().int().min(1).max(5).default(4),
  sillage: z.coerce.number().int().min(1).max(5).default(4),
  season: stringList,
  featured: z.boolean().default(false),
  newArrival: z.boolean().default(false),
  active: z.boolean().default(true),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional(),
  comment: z.string().trim().min(5, 'Please write a few words').max(2000),
});

const SORTS = {
  featured: { featured: -1, sold: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  'price-asc': { minPrice: 1 },
  'price-desc': { minPrice: -1 },
  rating: { ratingAvg: -1, numReviews: -1 },
  popular: { sold: -1 },
};

const uniqueSlug = async (name, ignoreId) => {
  const base = slugify(name) || 'product';
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await Product.exists({ slug, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) })) {
    i += 1;
    slug = `${base}-${i}`;
  }
  return slug;
};

export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, family, minPrice, maxPrice, sort = 'featured', featured, newArrival, inStock } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 9));

  const filter = { active: true };
  if (category && category !== 'All') filter.category = String(category);
  if (family) filter.family = { $in: String(family).split(',') };
  if (featured === 'true') filter.featured = true;
  if (newArrival === 'true') filter.newArrival = true;
  if (inStock === 'true') filter['sizes.stock'] = { $gt: 0 };
  if (minPrice || maxPrice) {
    filter.minPrice = {};
    if (minPrice) filter.minPrice.$gte = Number(minPrice);
    if (maxPrice) filter.minPrice.$lte = Number(maxPrice);
  }
  if (q) {
    const rx = new RegExp(escapeRegex(String(q).slice(0, 60)), 'i');
    filter.$or = [
      { name: rx },
      { family: rx },
      { tagline: rx },
      { 'notes.top': rx },
      { 'notes.heart': rx },
      { 'notes.base': rx },
    ];
  }

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort(SORTS[sort] || SORTS.featured)
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  res.json({ products, page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

export const productFilters = asyncHandler(async (_req, res) => {
  const [families, [range]] = await Promise.all([
    Product.distinct('family', { active: true }),
    Product.aggregate([
      { $match: { active: true } },
      { $group: { _id: null, min: { $min: '$minPrice' }, max: { $max: '$minPrice' } } },
    ]),
  ]);
  res.json({
    categories: ['Unisex', 'Women', 'Men'],
    families: families.filter(Boolean).sort(),
    priceRange: range ? { min: Math.floor(range.min), max: Math.ceil(range.max) } : { min: 0, max: 500 },
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const product = await Product.findOne({ ...query, active: true });
  if (!product) throw new ApiError(404, 'Fragrance not found');

  const related = await Product.find({
    active: true,
    _id: { $ne: product._id },
    $or: [{ family: product.family }, { category: product.category }],
  })
    .sort({ ratingAvg: -1, sold: -1 })
    .limit(4);

  res.json({ product, related });
});

/* ------------------------------ admin ------------------------------ */

export const adminListProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
  const filter = {};
  if (req.query.q) filter.name = new RegExp(escapeRegex(String(req.query.q)), 'i');
  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);
  res.json({ products, page, pages: Math.max(1, Math.ceil(total / limit)), total });
});

export const createProduct = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(req.body.name);
  const product = await Product.create({ ...req.body, slug });
  res.status(201).json({ product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  if (req.body.name && req.body.name !== product.name) product.slug = await uniqueSlug(req.body.name, product._id);
  Object.assign(product, req.body);
  await product.save(); // save() so the minPrice hook runs
  res.json({ product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  await Review.deleteMany({ product: product._id });
  res.json({ message: 'Product deleted' });
});

/* ----------------------------- reviews ----------------------------- */

export const listReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.id }).sort({ createdAt: -1 }).limit(100);
  res.json({ reviews });
});

export const addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Fragrance not found');

  const existing = await Review.exists({ product: product._id, user: req.user._id });
  if (existing) throw new ApiError(409, 'You have already reviewed this fragrance');

  const verifiedPurchase = !!(await Order.exists({
    user: req.user._id,
    status: { $ne: 'cancelled' },
    'items.product': product._id,
  }));

  const review = await Review.create({
    ...req.body,
    product: product._id,
    user: req.user._id,
    name: req.user.name,
    verifiedPurchase,
  });
  await Review.recalculate(product._id);
  res.status(201).json({ review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId);
  if (!review) throw new ApiError(404, 'Review not found');
  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw new ApiError(403, 'Not allowed');
  await review.deleteOne();
  await Review.recalculate(review.product);
  res.json({ message: 'Review removed' });
});
