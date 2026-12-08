import { useMemo, useState } from 'react';
import Modal from './Modal';
import { getCategory } from '../data/catalog';
import { applyPercent, formatPrice, parseDecimal } from '../utils/price';

const QUICK_VALUES = [5, 10, 15, 20];

const segmentBase = 'flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition';

export default function BulkPriceModal({ categories, products, initialScope, onApply, onClose }) {
  const [scope, setScope] = useState(initialScope);
  const [direction, setDirection] = useState('increase');
  const [percent, setPercent] = useState('');

  const value = parseDecimal(percent);
  let error = '';
  if (percent.trim() && (value === null || value <= 0)) error = 'Ingresá un porcentaje mayor a 0';
  else if (direction === 'decrease' && value >= 100) error = 'La reducción debe ser menor a 100%';
  const isValid = percent.trim() !== '' && !error;
  const signedPercent = direction === 'increase' ? value : -value;

  const sortedProducts = useMemo(
    () => [...products].sort((a, b) => a.name.localeCompare(b.name, 'es')),
    [products],
  );

  const affected = useMemo(() => {
    if (scope.startsWith('product:')) {
      const targetId = scope.slice(8);
      return products.filter((product) => product.id === targetId);
    }
    return products.filter((product) => scope === 'all' || product.category === scope);
  }, [products, scope]);

  const preview = isValid ? affected.slice(0, 4) : [];

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isValid && affected.length) onApply(scope, signedPercent);
  };

  return (
    <Modal
      title="Ajuste de precios por porcentaje"
      description="Aplicá un porcentaje sobre todo el catálogo, una clase o un solo producto."
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="bulk-form"
            disabled={!isValid || !affected.length}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Aplicar a {affected.length} {affected.length === 1 ? 'producto' : 'productos'}
          </button>
        </>
      }
    >
      <form id="bulk-form" onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Alcance</span>
          <select
            value={scope}
            onChange={(event) => setScope(event.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">Todo el catálogo</option>
            {categories.length > 0 && (
              <optgroup label="Por clase">
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name} ({category.currency})
                  </option>
                ))}
              </optgroup>
            )}
            {sortedProducts.length > 0 && (
              <optgroup label="Por producto">
                {sortedProducts.map((product) => (
                  <option key={product.id} value={`product:${product.id}`}>
                    {product.name}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>

        <div>
          <span className="text-sm font-medium text-slate-700">Tipo de ajuste</span>
          <div className="mt-1 flex gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setDirection('increase')}
              className={`${segmentBase} ${direction === 'increase' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600'}`}
            >
              Aumentar
            </button>
            <button
              type="button"
              onClick={() => setDirection('decrease')}
              className={`${segmentBase} ${direction === 'decrease' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-600'}`}
            >
              Reducir
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="bulk-percent" className="text-sm font-medium text-slate-700">
            Porcentaje
          </label>
          <div className="relative mt-1">
            <input
              id="bulk-percent"
              type="text"
              inputMode="decimal"
              autoFocus
              value={percent}
              onChange={(event) => setPercent(event.target.value)}
              placeholder="Ej: 10"
              aria-invalid={Boolean(error)}
              className={`w-full rounded-lg border py-2 pl-3 pr-8 text-sm tabular-nums focus:outline-none focus:ring-2 ${
                error ? 'border-red-400 focus:ring-red-200' : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">%</span>
          </div>
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          <div className="mt-2 flex gap-2">
            {QUICK_VALUES.map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => setPercent(String(quick))}
                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                {quick}%
              </button>
            ))}
          </div>
        </div>

        {preview.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Vista previa</p>
            <ul className="space-y-1.5 text-sm">
              {preview.map((product) => {
                const { currency } = getCategory(categories, product.category);
                return (
                  <li key={product.id} className="flex items-center justify-between gap-3">
                    <span className="truncate text-slate-700">{product.name}</span>
                    <span className="shrink-0 tabular-nums">
                      <span className="text-slate-400 line-through">{formatPrice(product.price, currency)}</span>{' '}
                      <span className="font-semibold text-slate-900">
                        {formatPrice(applyPercent(product.price, signedPercent), currency)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            {affected.length > preview.length && (
              <p className="mt-2 text-xs text-slate-500">y {affected.length - preview.length} más…</p>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
}
