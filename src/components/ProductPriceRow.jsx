import { useEffect, useRef, useState } from 'react';
import { CheckIcon, PencilIcon, XIcon } from './icons';
import { formatDate, formatPrice, parsePrice, toEditableString } from '../utils/price';

function Badge({ tone, children }) {
  const tones = {
    amber: 'bg-amber-100 text-amber-800 ring-amber-200',
    indigo: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  };
  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

export default function ProductPriceRow({ product, currency, originalPrice, changedInSession, onSave, onDirtyChange }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const isDirty = editing && parsePrice(draft) !== product.price;
  const isModified = product.price !== originalPrice;
  const diff = isModified && originalPrice > 0 ? ((product.price - originalPrice) / originalPrice) * 100 : null;

  useEffect(() => {
    onDirtyChange(product.id, isDirty);
  }, [product.id, isDirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange(product.id, false), [product.id, onDirtyChange]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const startEdit = () => {
    setDraft(toEditableString(product.price));
    setError('');
    setEditing(true);
  };

  const cancel = () => {
    setEditing(false);
    setError('');
  };

  const save = () => {
    const value = parsePrice(draft);
    if (value === null) {
      setError('Ingresá un número mayor o igual a 0');
      inputRef.current?.focus();
      return;
    }
    if (value !== product.price) onSave(product.id, value);
    setEditing(false);
    setError('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      save();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancel();
    }
  };

  const keepFocus = (event) => event.preventDefault();

  return (
    <li
      className={`relative flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
        changedInSession ? 'bg-indigo-50/60' : ''
      } ${isDirty ? 'bg-amber-50/70' : ''}`}
    >
      {(changedInSession || isDirty) && (
        <span className={`absolute inset-y-0 left-0 w-1 ${isDirty ? 'bg-amber-400' : 'bg-indigo-500'}`} />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="font-medium text-slate-900">{product.name}</p>
          {isModified && <Badge tone="amber">Modificado</Badge>}
          {changedInSession && <Badge tone="indigo">Esta sesión</Badge>}
        </div>
        <p className="mt-0.5 text-xs text-slate-500">
          {product.sku && <span className="font-mono">{product.sku}</span>}
          {product.sku && ' · '}
          Actualizado {formatDate(product.updatedAt)}
        </p>
      </div>

      <div className="flex flex-col items-stretch gap-1 sm:items-end">
        {editing ? (
          <div className="flex items-center gap-1.5">
            <div className="relative flex-1 sm:flex-none">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                {currency}
              </span>
              <input
                ref={inputRef}
                type="text"
                inputMode="decimal"
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError('');
                }}
                onKeyDown={handleKeyDown}
                onBlur={() => !isDirty && cancel()}
                aria-label={`Nuevo precio para ${product.name}`}
                aria-invalid={Boolean(error)}
                className={`w-full rounded-lg border py-1.5 pl-12 pr-3 text-right text-base font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-2 sm:w-40 ${
                  error ? 'border-red-400 focus:ring-red-200' : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
                }`}
              />
            </div>
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={save}
              aria-label="Guardar precio"
              title="Guardar (Enter)"
              className="rounded-lg bg-emerald-600 p-2 text-white hover:bg-emerald-700"
            >
              <CheckIcon />
            </button>
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={cancel}
              aria-label="Cancelar edición"
              title="Cancelar (Esc)"
              className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-100"
            >
              <XIcon />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={startEdit}
            title="Editar precio"
            className="group inline-flex items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-1.5 text-lg font-semibold tabular-nums text-slate-900 hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:justify-end"
          >
            {formatPrice(product.price, currency)}
            <PencilIcon className="h-4 w-4 text-slate-300 group-hover:text-indigo-500" />
          </button>
        )}

        {error && <p className="text-xs text-red-600">{error}</p>}
        {!error && isDirty && <p className="text-xs text-amber-700">Sin guardar · Enter guarda, Esc cancela</p>}
        {!editing && isModified && (
          <p className="px-3 text-xs text-slate-400 sm:text-right">
            Original <span className="line-through">{formatPrice(originalPrice, currency)}</span>
            {diff !== null && (
              <span className={`ml-1.5 font-semibold ${diff > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {diff > 0 ? '+' : ''}
                {diff.toFixed(1)}%
              </span>
            )}
          </p>
        )}
      </div>
    </li>
  );
}
