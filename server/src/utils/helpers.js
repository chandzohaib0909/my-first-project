import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const slugify = (text) =>
  String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export const signToken = (id) => jwt.sign({ id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const cookieOptions = () => ({
  httpOnly: true,
  secure: env.isHttps || env.cookieSameSite === 'none',
  sameSite: env.cookieSameSite,
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: '/',
});

export const sendToken = (res, user, status = 200) => {
  const token = signToken(user._id);
  res.cookie('token', token, cookieOptions());
  res.status(status).json({ user: user.toSafeJSON() });
};

export const orderNumber = () =>
  `AUR-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
