import { z } from 'zod';
import User from '../models/User.js';
import { ApiError, asyncHandler, cookieOptions, sendToken } from '../utils/helpers.js';

const email = z.string().trim().toLowerCase().email('Enter a valid email address');
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(80),
  email,
  password,
});

export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required') });

const addressSchema = z
  .object({
    fullName: z.string().trim().max(100).optional(),
    phone: z.string().trim().max(30).optional(),
    line1: z.string().trim().max(150).optional(),
    line2: z.string().trim().max(150).optional(),
    city: z.string().trim().max(80).optional(),
    state: z.string().trim().max(80).optional(),
    postalCode: z.string().trim().max(20).optional(),
    country: z.string().trim().max(80).optional(),
  })
  .optional();

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  address: addressSchema,
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: password,
});

export const register = asyncHandler(async (req, res) => {
  const exists = await User.findOne({ email: req.body.email });
  if (exists) throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create(req.body); // role is never taken from the request
  sendToken(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  sendToken(res, user);
});

export const logout = (_req, res) => {
  res.clearCookie('token', { ...cookieOptions(), maxAge: undefined });
  res.json({ message: 'Signed out' });
};

/** Returns { user: null } (200) for guests so the SPA can boot without console errors. */
export const me = (req, res) => res.json({ user: req.user ? req.user.toSafeJSON() : null });

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  if (address !== undefined) req.user.address = address;
  await req.user.save();
  res.json({ user: req.user.toSafeJSON() });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.password = req.body.newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
});
