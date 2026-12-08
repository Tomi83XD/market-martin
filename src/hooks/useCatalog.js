import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/catalog';
import { applyPercent } from '../utils/price';

const STORAGE_KEY = 'gestor-precios:catalog:v1';

const ORIGINAL_PRICES = new Map(INITIAL_PRODUCTS.map((product) => [product.id, product.price]));

const cloneInitial = () => INITIAL_PRODUCTS.map((product) => ({ ...product }));

const isValidCatalog = (data) =>
  Array.isArray(data) &&
  data.every((item) => item && typeof item.id === 'string' && typeof item.price === 'number' && item.price >= 0);

function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneInitial();
    const parsed = JSON.parse(raw);
    return isValidCatalog(parsed) ? parsed : cloneInitial();
  } catch {
    return cloneInitial();
  }
}

export function useCatalog() {
  const [products, setProducts] = useState(loadProducts);
  const [sessionChanged, setSessionChanged] = useState(() => new Set());
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      return;
    }
  }, [products]);

  const markSession = useCallback((ids) => {
    setSessionChanged((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
    setLastSavedAt(new Date());
  }, []);

  const updatePrice = useCallback(
    (id, price) => {
      const updatedAt = new Date().toISOString();
      setProducts((prev) => prev.map((product) => (product.id === id ? { ...product, price, updatedAt } : product)));
      markSession([id]);
    },
    [markSession],
  );

  const bulkAdjust = useCallback(
    (scope, percent) => {
      const updatedAt = new Date().toISOString();
      const ids = new Set(
        products
          .filter((product) => scope === 'all' || product.category === scope)
          .filter((product) => applyPercent(product.price, percent) !== product.price)
          .map((product) => product.id),
      );
      if (!ids.size) return 0;
      setProducts((prev) =>
        prev.map((product) =>
          ids.has(product.id) ? { ...product, price: applyPercent(product.price, percent), updatedAt } : product,
        ),
      );
      markSession(ids);
      return ids.size;
    },
    [products, markSession],
  );

  const resetPrices = useCallback(() => {
    setProducts(cloneInitial());
    setSessionChanged(new Set());
    setLastSavedAt(new Date());
    setVersion((value) => value + 1);
  }, []);

  const modifiedCount = useMemo(
    () => products.filter((product) => product.price !== ORIGINAL_PRICES.get(product.id)).length,
    [products],
  );

  return {
    products,
    originalPrices: ORIGINAL_PRICES,
    sessionChanged,
    lastSavedAt,
    version,
    modifiedCount,
    updatePrice,
    bulkAdjust,
    resetPrices,
  };
}
