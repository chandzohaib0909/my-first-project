import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);
const STORAGE_KEY = 'aurelia.cart.v1';
const DEFAULT_CONFIG = { freeShippingThreshold: 150, flatShipping: 12, taxRate: 0, stripeEnabled: false, currency: 'usd' };

const load = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
};

export const lineKey = (item) => `${item.productId}:${item.ml}`;

export function CartProvider({ children }) {
  const toast = useToast();
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState(DEFAULT_CONFIG);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    api.get('/config').then((c) => setConfig({ ...DEFAULT_CONFIG, ...c })).catch(() => {});
  }, []);

  const add = useCallback(
    (product, ml, qty = 1, { silent = false } = {}) => {
      const size = product.sizes.find((s) => s.ml === ml) || product.sizes.find((s) => s.stock > 0) || product.sizes[0];
      if (!size || size.stock < 1) {
        toast.error(`${product.name} is currently sold out`);
        return;
      }
      setItems((prev) => {
        const key = `${product._id}:${size.ml}`;
        const existing = prev.find((i) => lineKey(i) === key);
        const nextQty = Math.min(10, size.stock, (existing?.qty || 0) + qty);
        const line = {
          productId: product._id,
          slug: product.slug,
          name: product.name,
          accent: product.accent,
          image: product.images?.[0] || '',
          category: product.category,
          ml: size.ml,
          price: size.price,
          maxQty: Math.min(10, size.stock),
          qty: nextQty,
        };
        return existing ? prev.map((i) => (lineKey(i) === key ? { ...i, ...line } : i)) : [...prev, line];
      });
      if (!silent) {
        toast.success(`${product.name} added to your bag`);
        setOpen(true);
      }
    },
    [toast]
  );

  const setQty = useCallback((key, qty) => {
    setItems((prev) =>
      prev.map((i) => (lineKey(i) === key ? { ...i, qty: Math.max(1, Math.min(i.maxQty || 10, qty)) } : i))
    );
  }, []);

  const remove = useCallback((key) => setItems((prev) => prev.filter((i) => lineKey(i) !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
    const shippingFor = (discounted) =>
      discounted <= 0 || discounted >= config.freeShippingThreshold ? 0 : config.flatShipping;
    return { items, count, subtotal, open, setOpen, add, setQty, remove, clear, config, shippingFor };
  }, [items, open, add, setQty, remove, clear, config]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
