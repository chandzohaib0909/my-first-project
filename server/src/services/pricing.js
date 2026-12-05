import { Coupon } from '../models/Misc.js';
import { env } from '../config/env.js';
import { ApiError, round2 } from '../utils/helpers.js';

export const shopConfig = () => ({
  currency: env.currency,
  freeShippingThreshold: env.freeShippingThreshold,
  flatShipping: env.flatShipping,
  taxRate: env.taxRate,
});

/** Validates a coupon against a subtotal. Throws ApiError when unusable. */
export async function resolveCoupon(code, subtotal) {
  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon || !coupon.active) throw new ApiError(400, 'This code is not valid');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new ApiError(400, 'This code has expired');
  if (coupon.usageLimit && coupon.used >= coupon.usageLimit) throw new ApiError(400, 'This code has reached its usage limit');
  if (subtotal < coupon.minSubtotal) {
    throw new ApiError(400, `Spend at least $${coupon.minSubtotal} to use this code`);
  }
  const raw = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
  const discount = round2(Math.min(raw, subtotal));
  return { coupon, discount };
}

/** Computes every money figure for an order. Server-side source of truth. */
export function computeTotals(itemsPrice, discount = 0) {
  const discounted = Math.max(0, itemsPrice - discount);
  const shippingPrice = discounted === 0 || discounted >= env.freeShippingThreshold ? 0 : env.flatShipping;
  const taxPrice = round2(discounted * env.taxRate);
  const total = round2(discounted + shippingPrice + taxPrice);
  return { itemsPrice: round2(itemsPrice), discount: round2(discount), shippingPrice, taxPrice, total };
}
