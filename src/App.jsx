import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase/config';
import { useCatalog } from './hooks/useCatalog';
import { useCategories } from './hooks/useCategories';
import { useTheme } from './hooks/useTheme';
import { normalizeText } from './utils/price';
import Header from './components/Header';
import LoginScreen from './components/LoginScreen';
import CategoryFilter from './components/CategoryFilter';
import SearchBar from './components/SearchBar';
import ProductGroup from './components/ProductGroup';
import BulkPriceModal from './components/BulkPriceModal';
import AddProductModal from './components/AddProductModal';
import ManageCategoriesModal from './components/ManageCategoriesModal';
import ImportJsonModal from './components/ImportJsonModal';
import ExportModal from './components/ExportModal';
import Toast from './components/Toast';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const enabled = Boolean(user);
  const { categories, addCategory, updateCategoryName, deleteCategory } = useCategories(enabled);
  const {
    products,
    loading,
    error,
    sessionChanged,
    lastSavedAt,
    addProduct,
    updatePrice,
    updateName,
    deleteProduct,
    bulkAdjust,
  } = useCatalog(enabled);

  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [bulkScope, setBulkScope] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [dirtyIds, setDirtyIds] = useState(() => new Set());
  const [toast, setToast] = useState(null);

  const notify = useCallback((message) => setToast({ message, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleDirtyChange = useCallback((id, dirty) => {
    setDirtyIds((prev) => {
      if (prev.has(id) === dirty) return prev;
      const next = new Set(prev);
      if (dirty) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!dirtyIds.size) return undefined;
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirtyIds.size]);

  const counts = useMemo(
    () =>
      products.reduce((acc, product) => {
        acc[product.category] = (acc[product.category] ?? 0) + 1;
        return acc;
      }, {}),
    [products],
  );

  const groups = useMemo(() => {
    const term = normalizeText(query.trim());
    const categoryNameMap = new Map(categories.map((c) => [c.id, normalizeText(c.name)]));
    const filtered = products.filter(
      (product) =>
        (category === 'all' || product.category === category) &&
        (!term ||
          normalizeText(product.name).includes(term) ||
          normalizeText(product.sku).includes(term) ||
          (categoryNameMap.get(product.category) ?? '').includes(term) ||
          normalizeText(product.category).includes(term)),
    );

    const knownIds = new Set(categories.map((c) => c.id));
    const list = categories
      .map((cat) => ({
        category: cat,
        items: filtered
          .filter((product) => product.category === cat.id)
          .sort((a, b) => a.name.localeCompare(b.name, 'es')),
      }))
      .filter((group) => group.items.length > 0);

    const uncategorized = filtered
      .filter((product) => !knownIds.has(product.category))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));

    if (uncategorized.length > 0) {
      list.push({
        category: { id: 'sin-clase', name: 'Sin clase', currency: 'ARS' },
        items: uncategorized,
      });
    }

    return list;
  }, [products, categories, category, query]);

  const visibleCount = groups.reduce((total, group) => total + group.items.length, 0);

  const handleAddProduct = useCallback(
    async (data) => {
      await addProduct(data);
      notify('Producto agregado a Firebase');
    },
    [addProduct, notify],
  );

  const handleSave = useCallback(
    async (id, price) => {
      try {
        await updatePrice(id, price);
        notify('Precio guardado en Firebase');
      } catch {
        notify('Error al guardar en Firebase');
      }
    },
    [updatePrice, notify],
  );

  const handleSaveName = useCallback(
    async (id, name) => {
      try {
        await updateName(id, name);
        notify('Nombre actualizado en Firebase');
      } catch {
        notify('Error al actualizar nombre');
      }
    },
    [updateName, notify],
  );

  const handleDeleteProduct = useCallback(
    async (product) => {
      if (!window.confirm(`¿Eliminar "${product.name}"?`)) return;
      try {
        await deleteProduct(product.id);
        notify('Producto eliminado');
      } catch {
        notify('Error al eliminar producto');
      }
    },
    [deleteProduct, notify],
  );

  const handleAddCategory = useCallback(
    async (data) => {
      await addCategory(data);
      notify('Clase agregada');
    },
    [addCategory, notify],
  );

  const handleRenameCategory = useCallback(
    async (id, name) => {
      try {
        await updateCategoryName(id, name);
        notify('Clase renombrada en Firebase');
      } catch {
        notify('Error al renombrar clase');
      }
    },
    [updateCategoryName, notify],
  );

  const handleDeleteCategory = useCallback(
    async (id) => {
      try {
        await deleteCategory(id);
        if (category === id) setCategory('all');
        notify('Clase eliminada');
      } catch {
        notify('Error al eliminar clase');
      }
    },
    [deleteCategory, category, notify],
  );

  const handleBulkApply = async (scope, percent) => {
    try {
      const count = await bulkAdjust(scope, percent);
      setBulkScope(null);
      notify(
        count
          ? `Ajuste de ${percent > 0 ? '+' : ''}${percent}% aplicado a ${count} ${count === 1 ? 'producto' : 'productos'}`
          : 'No hubo cambios',
      );
    } catch {
      notify('Error al aplicar ajuste masivo');
    }
  };

  const clearFilters = () => {
    setCategory('all');
    setQuery('');
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        Verificando sesión…
      </div>
    );
  }

  if (!user) {
    return <LoginScreen theme={theme} onToggleTheme={toggleTheme} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto max-w-5xl space-y-3 px-4 py-4">
          <Header
            pendingCount={dirtyIds.size}
            lastSavedAt={lastSavedAt}
            sessionCount={sessionChanged.size}
            theme={theme}
            onToggleTheme={toggleTheme}
            onManageCategories={() => setCategoriesOpen(true)}
            onAdd={() => (categories.length ? setAddOpen(true) : setCategoriesOpen(true))}
            onBulk={() => setBulkScope(category)}
            onImport={() => setImportOpen(true)}
            onExport={() => setExportOpen(true)}
            onLogout={() => signOut(auth)}
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchBar value={query} onChange={setQuery} />
            <CategoryFilter
              categories={categories}
              counts={counts}
              total={products.length}
              value={category}
              onChange={setCategory}
            />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Mostrando {visibleCount} de {products.length} productos · Tocá un precio para editarlo
        </p>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Conectando con Firebase…
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            <p className="font-semibold">Error de conexión con Firestore</p>
            <p className="mt-1 text-xs">{error}</p>
          </div>
        ) : groups.length ? (
          groups.map(({ category: cat, items }) => (
            <ProductGroup
              key={cat.id}
              category={cat}
              items={items}
              sessionChanged={sessionChanged}
              onSave={handleSave}
              onSaveName={handleSaveName}
              onRenameCategory={handleRenameCategory}
              onDelete={handleDeleteProduct}
              onDirtyChange={handleDirtyChange}
              onBulk={setBulkScope}
            />
          ))
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="font-medium text-slate-700 dark:text-slate-200">
              {categories.length === 0 ? 'Todavía no creaste ninguna clase' : 'Todavía no cargaste productos'}
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {categories.length === 0
                ? 'Creá tu primera clase (ej: Almacén, Bebidas) para empezar.'
                : 'Agregá tu primer producto con su clase y precio.'}
            </p>
            <button
              type="button"
              onClick={() => (categories.length === 0 ? setCategoriesOpen(true) : setAddOpen(true))}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              {categories.length === 0 ? 'Crear primera clase' : '+ Agregar producto'}
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="font-medium text-slate-700 dark:text-slate-200">No se encontraron productos</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </main>

      {categoriesOpen && (
        <ManageCategoriesModal
          categories={categories}
          counts={counts}
          onAdd={handleAddCategory}
          onRename={handleRenameCategory}
          onDelete={handleDeleteCategory}
          onClose={() => setCategoriesOpen(false)}
        />
      )}

      {addOpen && (
        <AddProductModal
          categories={categories}
          initialCategory={category}
          onAdd={handleAddProduct}
          onClose={() => setAddOpen(false)}
        />
      )}

      {bulkScope && (
        <BulkPriceModal
          categories={categories}
          products={products}
          initialScope={bulkScope}
          onApply={handleBulkApply}
          onClose={() => setBulkScope(null)}
        />
      )}

      {importOpen && (
        <ImportJsonModal
          existingCategories={categories}
          existingProducts={products}
          onClose={() => setImportOpen(false)}
          onNotify={notify}
        />
      )}

      {exportOpen && (
        <ExportModal products={products} categories={categories} onClose={() => setExportOpen(false)} onNotify={notify} />
      )}

      <Toast key={toast?.id} message={toast?.message} />
    </div>
  );
}
