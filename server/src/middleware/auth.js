import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/helpers.js';

const extractToken = (req) => {
  if (req.cookies?.token) return req.cookies.token;
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
};

const loadUser = async (req) => {
  const token = extractToken(req);
  if (!token) return null;
  try {
    const { id } = jwt.verify(token, env.jwtSecret);
    return await User.findById(id);
  } catch {
    return null;
  }
};

/** Attaches req.user when a valid session exists; never rejects. */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  req.user = await loadUser(req);
  next();
});

/** Requires a valid session. */
export const protect = asyncHandler(async (req, _res, next) => {
  const user = await loadUser(req);
  if (!user) throw new ApiError(401, 'Please sign in to continue');
  req.user = user;
  next();
});

export const adminOnly = (req, _res, next) => {
  if (req.user?.role !== 'admin') return next(new ApiError(403, 'Administrator access required'));
  next();
};
