import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { adminOnly, optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/common.js';
import * as auth from '../controllers/auth.js';
import * as products from '../controllers/products.js';
import * as orders from '../controllers/orders.js';
import * as wishlist from '../controllers/wishlist.js';
import * as misc from '../controllers/misc.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});
const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many submissions. Please try again later.' },
});

router.get('/health', (_req, res) => res.json({ ok: true, uptime: process.uptime() }));
router.get('/config', misc.getConfig);

/* auth */
router.post('/auth/register', authLimiter, validate(auth.registerSchema), auth.register);
router.post('/auth/login', authLimiter, validate(auth.loginSchema), auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', optionalAuth, auth.me);
router.put('/auth/profile', protect, validate(auth.profileSchema), auth.updateProfile);
router.put('/auth/password', protect, authLimiter, validate(auth.passwordSchema), auth.changePassword);

/* catalogue */
router.get('/products', products.listProducts);
router.get('/products/filters', products.productFilters);
router.get('/products/:idOrSlug', products.getProduct);
router.get('/products/:id/reviews', products.listReviews);
router.post('/products/:id/reviews', protect, validate(products.reviewSchema), products.addReview);
router.delete('/reviews/:reviewId', protect, products.deleteReview);

/* wishlist */
router.get('/wishlist', protect, wishlist.getWishlist);
router.post('/wishlist/:productId', protect, wishlist.toggleWishlist);

/* orders */
router.post('/orders', protect, validate(orders.orderSchema), orders.createOrder);
router.get('/orders/mine', protect, orders.myOrders);
router.get('/orders/:id', protect, orders.getOrder);
router.post('/orders/:id/verify-payment', protect, orders.verifyPayment);
router.put('/orders/:id/cancel', protect, orders.cancelOrder);

/* coupons / forms */
router.post('/coupons/validate', misc.validateCoupon);
router.post('/contact', formLimiter, validate(misc.contactSchema), misc.sendMessage);
router.post('/newsletter', formLimiter, validate(misc.newsletterSchema), misc.subscribe);

/* admin */
const admin = Router();
admin.use(protect, adminOnly);
admin.get('/stats', misc.dashboardStats);
admin.get('/products', products.adminListProducts);
admin.post('/products', validate(products.productSchema), products.createProduct);
admin.put('/products/:id', validate(products.productSchema), products.updateProduct);
admin.delete('/products/:id', products.deleteProduct);
admin.get('/orders', orders.adminListOrders);
admin.put('/orders/:id', validate(orders.statusSchema), orders.adminUpdateOrder);
admin.get('/coupons', misc.listCoupons);
admin.post('/coupons', validate(misc.couponSchema), misc.createCoupon);
admin.put('/coupons/:id', validate(misc.couponSchema), misc.updateCoupon);
admin.delete('/coupons/:id', misc.deleteCoupon);
admin.get('/messages', misc.listMessages);
admin.put('/messages/:id/read', misc.toggleMessageRead);
admin.delete('/messages/:id', misc.deleteMessage);
admin.get('/users', misc.listUsers);
admin.put('/users/:id/role', misc.setUserRole);
router.use('/admin', admin);

export default router;
