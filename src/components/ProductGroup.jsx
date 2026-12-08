import ProductPriceRow from './ProductPriceRow';
import { PercentIcon } from './icons';

export default function ProductGroup({ category, items, sessionChanged, onSave, onSaveName, onDelete, onDirtyChange, onBulk }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/70">
        <div className="flex items-baseline gap-2">
          <h2 className="font-semibold text-slate-900 dark:text-white">{category.name}</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {items.length} {items.length === 1 ? 'producto' : 'productos'} · {category.currency}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onBulk(category.id)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
        >
          <PercentIcon className="h-3.5 w-3.5" />
          Ajustar
        </button>
      </header>
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {items.map((product) => (
          <ProductPriceRow
            key={product.id}
            product={product}
            currency={category.currency}
            changedInSession={sessionChanged.has(product.id)}
            onSave={onSave}
            onSaveName={onSaveName}
            onBulkProduct={(id) => onBulk(`product:${id}`)}
            onDelete={onDelete}
            onDirtyChange={onDirtyChange}
          />
        ))}
      </ul>
    </section>
  );
}
