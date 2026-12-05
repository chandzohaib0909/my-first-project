import mongoose from 'mongoose';

const sizeSchema = new mongoose.Schema(
  {
    ml: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, index: true },
    tagline: { type: String, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 4000 },
    category: { type: String, enum: ['Unisex', 'Women', 'Men'], required: true, index: true },
    family: { type: String, trim: true, index: true }, // Woody, Floral, Oriental, Fresh, Leather ...
    concentration: { type: String, enum: ['Extrait de Parfum', 'Eau de Parfum', 'Eau de Toilette'], default: 'Eau de Parfum' },
    notes: {
      top: [String],
      heart: [String],
      base: [String],
    },
    sizes: {
      type: [sizeSchema],
      validate: [(v) => Array.isArray(v) && v.length > 0, 'At least one size is required'],
    },
    minPrice: { type: Number, default: 0, index: true },
    images: [String], // optional absolute URLs; UI falls back to generated bottle art
    accent: { type: String, default: '#C5A059' }, // liquid colour used in the generated bottle art
    longevity: { type: Number, min: 1, max: 5, default: 4 },
    sillage: { type: Number, min: 1, max: 5, default: 4 },
    season: [String],
    featured: { type: Boolean, default: false, index: true },
    newArrival: { type: Boolean, default: false },
    active: { type: Boolean, default: true, index: true },
    sold: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.pre('save', function setMinPrice(next) {
  if (this.sizes?.length) this.minPrice = Math.min(...this.sizes.map((s) => s.price));
  next();
});

productSchema.virtual('totalStock').get(function totalStock() {
  return (this.sizes || []).reduce((sum, s) => sum + s.stock, 0);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

export default mongoose.model('Product', productSchema);
