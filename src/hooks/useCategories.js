import { useCallback, useEffect, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const COLLECTION_NAME = 'categories';

export function useCategories(enabled = true) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!enabled) {
      setCategories([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      collection(db, COLLECTION_NAME),
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => a.name.localeCompare(b.name, 'es'));
        setCategories(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [enabled]);

  const addCategory = useCallback(async ({ name, currency }) => {
    const ref = doc(collection(db, COLLECTION_NAME));
    const newCategory = {
      id: ref.id,
      name: name.trim(),
      currency,
    };
    await setDoc(ref, newCategory);
    return newCategory;
  }, []);

  const updateCategoryName = useCallback(async (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    await updateDoc(doc(db, COLLECTION_NAME, id), { name: trimmed });
  }, []);

  const deleteCategory = useCallback(async (id) => {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  }, []);

  return {
    categories,
    loading,
    addCategory,
    updateCategoryName,
    deleteCategory,
  };
}
