import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import BottleArt from './BottleArt.jsx';
import { Rating } from './ui.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { formatPrice, minPrice } from '../utils/format.js';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const wishlist = useWishlist();
  const saved = wishlist.has(product._id);
  const inStock = product.sizes.some((s) => s.stock > 0);
  const firstAvailable = product.sizes.find((s) => s.stock > 0) || product.sizes[0];

  return (
    <article className="group card flex flex-col justify-between overflow-hidden transition-all duration-300 hover:border-gold-500/40 hover:shadow-lg">
      <div>
        <div className="relative aspect-[4/5] overflow-hidden bg-cream-200">
          <Link to={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                <BottleArt accent={product.accent} label={product.name} ml={firstAvailable?.ml} />
              </div>
            )}
          </Link>

          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            <span className="badge border border-obsidian-900/10 bg-cream-50/90 text-obsidian-900">{product.category}</span>
            {product.newArrival && <span className="badge bg-gold-500 text-obsidian-900">New</span>}
            {!inStock && <span className="badge bg-obsidian-900 text-cream-100">Sold out</span>}
          </div>

          <button
            onClick={() => wishlist.toggle(product._id, product.name)}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={saved}
            className="absolute right-3 top-3 rounded-full bg-cream-50/90 p-2.5 shadow-sm backdrop-blur transition hover:scale-110"
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-red-500 text-red-500' : 'text-obsidian-900'}`} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-2xl leading-tight text-obsidian-900">
              <Link to={`/product/${product.slug}`} className="hover:text-gold-600">{product.name}</Link>
            </h3>
            <span className="whitespace-nowrap text-base font-medium text-gold-600">
              {product.sizes.length > 1 && <span className="mr-1 text-[10px] font-normal uppercase tracking-wider text-obsidian-800/50">from</span>}
              {formatPrice(minPrice(product))}
            </span>
          </div>
          <p className="mt-1 text-xs text-obsidian-800/60">{product.concentration} · {product.sizes.map((s) => `${s.ml}ml`).join(' / ')}</p>
          <div className="mt-3"><Rating value={product.ratingAvg} count={product.numReviews} /></div>
          <p className="mt-3 border-t border-obsidian-900/10 pt-3 text-xs tracking-wide text-obsidian-800/80">
            {[...(product.notes?.top || []).slice(0, 1), ...(product.notes?.heart || []).slice(0, 1), ...(product.notes?.base || []).slice(0, 1)].join(' • ')}
          </p>
        </div>
      </div>

      <div className="px-6 pb-6">
        <button
          onClick={() => add(product, firstAvailable.ml)}
          disabled={!inStock}
          className="btn-outline w-full"
        >
          <ShoppingBag className="h-4 w-4" />
          {inStock ? `Add ${firstAvailable.ml}ml to Bag` : 'Sold Out'}
        </button>
      </div>
    </article>
  );
}
