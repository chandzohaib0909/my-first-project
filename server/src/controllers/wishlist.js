import mongoose from 'mongoose';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({ path: 'wishlist', match: { active: true } });
  res.json({ products: user.wishlist, ids: user.wishlist.map((p) => String(p._id)) });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) throw new ApiError(400, 'Invalid product');
  if (!(await Product.exists({ _id: productId }))) throw new ApiError(404, 'Fragrance not found');

  const has = req.user.wishlist.some((id) => String(id) === productId);
  req.user.wishlist = has
    ? req.user.wishlist.filter((id) => String(id) !== productId)
    : [...req.user.wishlist, productId];
  await req.user.save();
  res.json({ ids: req.user.wishlist.map(String), added: !has });
});
