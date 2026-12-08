import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase/config';
import { CATEGORIES } from './data/catalog';
import { useCatalog } from './hooks/useCatalog';
import { normalizeText } from './utils/price';
import Header from './components/Header';
import LoginScreen from './components/LoginScreen';
import CategoryFilter from './components/CategoryFilter';
import SearchBar from './components/SearchBar';
import ProductGroup from './components/ProductGroup';
import BulkPriceModal from './components/BulkPriceModal';
import AddProductModal from './components/AddProductModal';
import ExportModal from './components/ExportModal';
import Toast from './components/Toast';

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const {
    products,
    loading,
    error,
    originalPrices,
    sessionChanged,
    lastSavedAt,
    version,
    modifiedCount,
    addProduct,
    updatePrice,
    bulkAdjust,
    resetPrices,
  } = useCatalog(Boolean(user));

  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [onlyModified, setOnlyModified] = useState(false);
  const [bulkScope, setBulkScope] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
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
    const filtered = products.filter(
      (product) =>
        (category === 'all' || product.category === category) &&
        (!term || normalizeText(product.name).includes(term) || normalizeText(product.sku).includes(term)) &&
        (!onlyModified || product.price !== originalPrices.get(product.id)),
    );
    return CATEGORIES.map((cat) => ({
      category: cat,
      items: filtered.filter((product) => product.category === cat.id).sort((a, b) => a.name.localeCompare(b.name, 'es')),
    })).filter((group) => group.items.length > 0);
  }, [products, category, query, onlyModified, originalPrices]);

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

  const handleBulkApply = async (scope, percent) => {
    try {
      const count = await bulkAdjust(scope, percent);
      setBulkScope(null);
      notify(count ? `Ajuste de ${percent > 0 ? '+' : ''}${percent}% aplicado a ${count} productos` : 'No hubo cambios');
    } catch {
      notify('Error al aplicar ajuste masivo');
    }
  };

  const handleReset = async () => {
    if (window.confirm('¿Restablecer todos los precios a sus valores iniciales? Se perderán las modificaciones.')) {
      try {
        await resetPrices();
        notify('Precios restablecidos en Firebase');
      } catch {
        notify('Error al restablecer precios');
      }
    }
  };

  const clearFilters = () => {
    setCategory('all');
    setQuery('');
    setOnlyModified(false);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">
        Verificando sesión…
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-5xl space-y-3 px-4 py-4">
          <Header
            pendingCount={dirtyIds.size}
            lastSavedAt={lastSavedAt}
            modifiedCount={modifiedCount}
            sessionCount={sessionChanged.size}
            onAdd={() => setAddOpen(true)}
            onBulk={() => setBulkScope(category)}
            onExport={() => setExportOpen(true)}
            onReset={handleReset}
            onLogout={() => signOut(auth)}
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchBar value={query} onChange={setQuery} />
            <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={onlyModified}
                onChange={(event) => setOnlyModified(event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
              />
              Solo modificados
            </label>
          </div>
          <CategoryFilter
            categories={CATEGORIES}
            counts={counts}
            total={products.length}
            value={category}
            onChange={setCategory}
          />
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <p className="text-xs text-slate-500">
          Mostrando {visibleCount} de {products.length} productos · Tocá un precio para editarlo
        </p>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            Conectando con Firebase…
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center text-sm text-red-700">
            <p className="font-semibold">Error de conexión con Firestore</p>
            <p className="mt-1 text-xs text-red-600">{error}</p>
          </div>
        ) : groups.length ? (
          groups.map(({ category: cat, items }) => (
            <ProductGroup
              key={cat.id}
              category={cat}
              items={items}
              version={version}
              originalPrices={originalPrices}
              sessionChanged={sessionChanged}
              onSave={handleSave}
              onDirtyChange={handleDirtyChange}
              onBulk={setBulkScope}
            />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="font-medium text-slate-700">No se encontraron productos</p>
            <button type="button" onClick={clearFilters} className="mt-2 text-sm font-medium text-indigo-600 hover:underline">
              Limpiar filtros
            </button>
          </div>
        )}
      </main>

      {addOpen && (
        <AddProductModal
          categories={CATEGORIES}
          initialCategory={category}
          onAdd={handleAddProduct}
          onClose={() => setAddOpen(false)}
        />
      )}

      {bulkScope && (
        <BulkPriceModal
          categories={CATEGORIES}
          products={products}
          initialScope={bulkScope}
          onApply={handleBulkApply}
          onClose={() => setBulkScope(null)}
        />
      )}

      {exportOpen && <ExportModal products={products} onClose={() => setExportOpen(false)} onNotify={notify} />}

      <Toast key={toast?.id} message={toast?.message} />
    </div>
  );
}
