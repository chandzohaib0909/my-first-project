import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const WishlistContext = createContext(null);
const STORAGE_KEY = 'aurelia.wishlist.v1';

const loadLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

/** Guests keep a local wishlist; signed-in customers sync it to their account. */
export function WishlistProvider({ children }) {
  const { user, loading } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState(loadLocal);
  const syncedFor = useRef(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      syncedFor.current = null;
      setIds(loadLocal());
      return;
    }
    if (syncedFor.current === user._id) return;
    syncedFor.current = user._id;

    (async () => {
      let serverIds = user.wishlist || [];
      // merge anything saved as a guest into the account
      const local = loadLocal().filter((id) => !serverIds.includes(id));
      for (const id of local) {
        try {
          // eslint-disable-next-line no-await-in-loop
          const res = await api.post(`/wishlist/${id}`);
          serverIds = res.ids;
        } catch {
          /* product may no longer exist */
        }
      }
      localStorage.removeItem(STORAGE_KEY);
      setIds(serverIds);
    })();
  }, [user, loading]);

  const toggle = useCallback(
    async (productId, name = 'Fragrance') => {
      if (user) {
        try {
          const res = await api.post(`/wishlist/${productId}`);
          setIds(res.ids);
          toast.success(res.added ? `${name} saved to your wishlist` : `${name} removed from your wishlist`);
        } catch (e) {
          toast.error(e.message);
        }
        return;
      }
      setIds((prev) => {
        const has = prev.includes(productId);
        const next = has ? prev.filter((i) => i !== productId) : [...prev, productId];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        toast.success(has ? `${name} removed from your wishlist` : `${name} saved to your wishlist`);
        return next;
      });
    },
    [user, toast]
  );

  const value = useMemo(() => ({ ids, has: (id) => ids.includes(id), toggle }), [ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
