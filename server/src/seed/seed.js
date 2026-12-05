import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { Coupon, Message, Subscriber } from '../models/Misc.js';
import { slugify } from '../utils/helpers.js';
import { coupons, products, reviewSamples } from './data.js';

const destroyOnly = process.argv.includes('--destroy');

async function run() {
  await connectDB();

  await Promise.all([
    Review.deleteMany(),
    Product.deleteMany(),
    Coupon.deleteMany(),
    Order.deleteMany(),
    Message.deleteMany(),
    Subscriber.deleteMany(),
    User.deleteMany({ email: { $in: [env.adminEmail, 'customer@aurelia.com'] } }),
  ]);
  console.log('Cleared existing catalogue, orders, coupons and seed users.');

  if (destroyOnly) return;

  const admin = await User.create({ name: 'Maison Admin', email: env.adminEmail, password: env.adminPassword, role: 'admin' });
  const customer = await User.create({ name: 'Camille Laurent', email: 'customer@aurelia.com', password: 'Customer@123' });

  const created = [];
  for (const p of products) {
    const doc = new Product({ ...p, slug: slugify(p.name) });
    // eslint-disable-next-line no-await-in-loop
    await doc.save();
    created.push(doc);
  }
  console.log(`Created ${created.length} fragrances.`);

  // A few reviews on the best sellers
  const reviewers = [customer, admin];
  for (const product of created.slice(0, 6)) {
    for (let i = 0; i < reviewers.length; i += 1) {
      const sample = reviewSamples[(created.indexOf(product) + i) % reviewSamples.length];
      // eslint-disable-next-line no-await-in-loop
      await Review.create({ ...sample, product: product._id, user: reviewers[i]._id, name: reviewers[i].name, verifiedPurchase: i === 0 });
    }
    // eslint-disable-next-line no-await-in-loop
    await Review.recalculate(product._id);
  }

  await Coupon.insertMany(coupons);

  console.log('\nSeed complete.');
  console.log(`  Admin:    ${env.adminEmail} / ${env.adminPassword}`);
  console.log('  Customer: customer@aurelia.com / Customer@123');
  console.log('  Coupons:  WELCOME10 (10%), AURELIA20 ($20 off $200+)');
}

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
