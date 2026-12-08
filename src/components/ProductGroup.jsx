import ProductPriceRow from './ProductPriceRow';
import { PercentIcon } from './icons';

export default function ProductGroup({ category, items, version, originalPrices, sessionChanged, onSave, onDirtyChange, onBulk }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
        <div className="flex items-baseline gap-2">
          <h2 className="font-semibold text-slate-900">{category.name}</h2>
          <span className="text-xs text-slate-500">
            {items.length} {items.length === 1 ? 'producto' : 'productos'} · {category.currency}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onBulk(category.id)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
        >
          <PercentIcon className="h-3.5 w-3.5" />
          Ajustar
        </button>
      </header>
      <ul className="divide-y divide-slate-100">
        {items.map((product) => (
          <ProductPriceRow
            key={`${product.id}-${version}`}
            product={product}
            currency={category.currency}
            originalPrice={originalPrices.get(product.id)}
            changedInSession={sessionChanged.has(product.id)}
            onSave={onSave}
            onDirtyChange={onDirtyChange}
          />
        ))}
      </ul>
    </section>
  );
}
