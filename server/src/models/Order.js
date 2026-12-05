import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    slug: String,
    accent: String,
    image: String,
    ml: Number,
    price: Number,
    qty: { type: Number, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [orderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: String,
      line1: { type: String, required: true },
      line2: String,
      city: { type: String, required: true },
      state: String,
      postalCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    email: String,
    notes: String,
    giftWrap: { type: Boolean, default: false },
    paymentMethod: { type: String, enum: ['card', 'cod'], required: true },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    stripeSessionId: String,
    itemsPrice: Number,
    discount: { type: Number, default: 0 },
    couponCode: String,
    shippingPrice: Number,
    taxPrice: Number,
    total: Number,
    status: {
      type: String,
      enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'processing',
      index: true,
    },
    trackingNumber: String,
    shippedAt: Date,
    deliveredAt: Date,
    cancelledAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
