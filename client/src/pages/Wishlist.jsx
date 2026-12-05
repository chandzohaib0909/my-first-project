import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { usePageTitle } from '../hooks/useApi.js';
import ProductCard from '../components/ProductCard.jsx';
import { EmptyState, PageHeader, ProductSkeleton } from '../components/ui.jsx';

export default function Wishlist() {
  usePageTitle('Wishlist');
  const { user, loading: authLoading } = useAuth();
  const { ids } = useWishlist();
  const [products, setProducts] = useState(null);

  // Resolve saved ids to products (guests have ids only, so look each one up)
  useEffect(() => {
    if (authLoading) return;
    let live = true;
    (async () => {
      try {
        if (user) {
          const d = await api.get('/wishlist');
          if (live) setProducts(d.products);
        } else {
          const all = await api.get('/products', { limit: 48 });
          if (live) setProducts(all.products.filter((p) => ids.includes(p._id)));
        }
      } catch {
        if (live) setProducts([]);
      }
    })();
    return () => { live = false; };
  }, [user, authLoading, ids.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = (products || []).filter((p) => ids.includes(p._id));

  return (
    <>
      <PageHeader eyebrow="Saved for later" title="Your Wishlist" />
      <div className="container-x py-12">
        {products === null ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <ProductSkeleton key={i} />)}</div>
        ) : visible.length === 0 ? (
          <EmptyState icon={Heart} title="Nothing saved yet" text="Tap the heart on any fragrance to keep it here." action={<Link to="/shop" className="btn-dark">Explore Collections</Link>} />
        ) : (
          <>
            {!user && <p className="mb-6 rounded-xl bg-cream-200 p-4 text-sm"><Link to="/login" className="underline">Sign in</Link> to keep your wishlist across devices.</p>}
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visible.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          </>
        )}
      </div>
    </>
  );
}
