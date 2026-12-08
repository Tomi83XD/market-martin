import { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, doc, onSnapshot, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/config';
import { INITIAL_PRODUCTS } from '../data/catalog';
import { applyPercent } from '../utils/price';

const COLLECTION_NAME = 'products';
const ORIGINAL_PRICES = new Map(INITIAL_PRODUCTS.map((product) => [product.id, product.price]));

async function seedInitialProducts() {
  const batch = writeBatch(db);
  INITIAL_PRODUCTS.forEach((product) => {
    const ref = doc(db, COLLECTION_NAME, product.id);
    batch.set(ref, product);
  });
  await batch.commit();
}

export function useCatalog(enabled = true) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionChanged, setSessionChanged] = useState(() => new Set());
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setProducts([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const colRef = collection(db, COLLECTION_NAME);

    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setProducts(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [enabled]);

  const markSession = useCallback((ids) => {
    setSessionChanged((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return next;
    });
    setLastSavedAt(new Date());
  }, []);

  const addProduct = useCallback(
    async ({ name, category, price, sku }) => {
      const ref = doc(collection(db, COLLECTION_NAME));
      const newProduct = {
        id: ref.id,
        name: name.trim(),
        category,
        price,
        sku: sku.trim(),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(ref, newProduct);
      markSession([ref.id]);
      return newProduct;
    },
    [markSession],
  );

  const updatePrice = useCallback(
    async (id, price) => {
      const updatedAt = new Date().toISOString();
      await updateDoc(doc(db, COLLECTION_NAME, id), { price, updatedAt });
      markSession([id]);
    },
    [markSession],
  );

  const bulkAdjust = useCallback(
    async (scope, percent) => {
      const updatedAt = new Date().toISOString();
      const targets = products.filter((product) => {
        if (scope !== 'all' && product.category !== scope) return false;
        return applyPercent(product.price, percent) !== product.price;
      });

      if (!targets.length) return 0;

      const batch = writeBatch(db);
      targets.forEach((product) => {
        const ref = doc(db, COLLECTION_NAME, product.id);
        batch.update(ref, { price: applyPercent(product.price, percent), updatedAt });
      });
      await batch.commit();

      markSession(targets.map((p) => p.id));
      return targets.length;
    },
    [products, markSession],
  );

  const resetPrices = useCallback(async () => {
    await seedInitialProducts();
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
    loading,
    error,
    originalPrices: ORIGINAL_PRICES,
    sessionChanged,
    lastSavedAt,
    version,
    modifiedCount,
    addProduct,
    updatePrice,
    bulkAdjust,
    resetPrices,
  };
}
