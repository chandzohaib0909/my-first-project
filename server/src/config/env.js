import dotenv from 'dotenv';

dotenv.config();

const num = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: num(process.env.PORT, 5000),
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, ''),
  isHttps: (process.env.CLIENT_URL || '').startsWith('https://'),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aurelia',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '30d',
  cookieSameSite: process.env.COOKIE_SAMESITE || 'lax',
  currency: (process.env.CURRENCY || 'usd').toLowerCase(),
  freeShippingThreshold: num(process.env.FREE_SHIPPING_THRESHOLD, 150),
  flatShipping: num(process.env.FLAT_SHIPPING, 12),
  taxRate: num(process.env.TAX_RATE, 0),
  adminEmail: process.env.ADMIN_EMAIL || 'admin@aurelia.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
};

if (env.isProd && env.jwtSecret === 'dev-only-secret-change-me') {
  console.error('FATAL: JWT_SECRET must be set in production.');
  process.exit(1);
}
