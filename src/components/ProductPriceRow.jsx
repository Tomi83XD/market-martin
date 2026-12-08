import { useEffect, useRef, useState } from 'react';
import { CheckIcon, PencilIcon, PercentIcon, TrashIcon, XIcon } from './icons';
import { formatDate, formatPrice, parsePrice, toEditableString } from '../utils/price';

function Badge({ children }) {
  return (
    <span className="inline-flex items-center rounded-md bg-indigo-100 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200 dark:bg-indigo-950/70 dark:text-indigo-300 dark:ring-indigo-800">
      {children}
    </span>
  );
}

export default function ProductPriceRow({
  product,
  currency,
  changedInSession,
  onSave,
  onSaveName,
  onBulkProduct,
  onDelete,
  onDirtyChange,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [nameError, setNameError] = useState('');
  const nameInputRef = useRef(null);

  const isPriceDirty = editing && parsePrice(draft) !== product.price;
  const isNameDirty = editingName && nameDraft.trim() !== product.name;
  const isDirty = isPriceDirty || isNameDirty;

  useEffect(() => {
    onDirtyChange(product.id, isDirty);
  }, [product.id, isDirty, onDirtyChange]);

  useEffect(() => () => onDirtyChange(product.id, false), [product.id, onDirtyChange]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  useEffect(() => {
    if (editingName) nameInputRef.current?.select();
  }, [editingName]);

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

  const startEditName = () => {
    setNameDraft(product.name);
    setNameError('');
    setEditingName(true);
  };

  const cancelName = () => {
    setEditingName(false);
    setNameError('');
  };

  const saveName = () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setNameError('El nombre no puede estar vacío');
      nameInputRef.current?.focus();
      return;
    }
    if (trimmed !== product.name) onSaveName(product.id, trimmed);
    setEditingName(false);
    setNameError('');
  };

  const handleNameKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveName();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      cancelName();
    }
  };

  const keepFocus = (event) => event.preventDefault();

  return (
    <li
      className={`relative flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
        changedInSession ? 'bg-indigo-50/60 dark:bg-indigo-950/30' : ''
      } ${isDirty ? 'bg-amber-50/70 dark:bg-amber-950/30' : ''}`}
    >
      {(changedInSession || isDirty) && (
        <span className={`absolute inset-y-0 left-0 w-1 ${isDirty ? 'bg-amber-400' : 'bg-indigo-500'}`} />
      )}

      <div className="min-w-0 flex-1">
        {editingName ? (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <input
                ref={nameInputRef}
                type="text"
                value={nameDraft}
                onChange={(event) => {
                  setNameDraft(event.target.value);
                  setNameError('');
                }}
                onKeyDown={handleNameKeyDown}
                onBlur={() => !isNameDirty && cancelName()}
                aria-label={`Nuevo nombre para ${product.name}`}
                aria-invalid={Boolean(nameError)}
                className={`w-full max-w-md rounded-lg border bg-white px-2.5 py-1 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-slate-100 ${
                  nameError
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200 dark:border-slate-600'
                }`}
              />
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={saveName}
                aria-label="Guardar nombre"
                title="Guardar (Enter)"
                className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
              >
                <CheckIcon />
              </button>
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={cancelName}
                aria-label="Cancelar edición de nombre"
                title="Cancelar (Esc)"
                className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <XIcon />
              </button>
            </div>
            {nameError && <p className="text-xs text-red-600 dark:text-red-400">{nameError}</p>}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={startEditName}
              title="Editar nombre"
              className="group inline-flex items-center gap-1.5 rounded-md text-left font-medium text-slate-900 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-100 dark:hover:text-indigo-400"
            >
              <span>{product.name}</span>
              <PencilIcon className="h-3.5 w-3.5 shrink-0 text-slate-300 group-hover:text-indigo-500 dark:text-slate-600" />
            </button>
            {changedInSession && <Badge>Esta sesión</Badge>}
          </div>
        )}
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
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
                onBlur={() => !isPriceDirty && cancel()}
                aria-label={`Nuevo precio para ${product.name}`}
                aria-invalid={Boolean(error)}
                className={`w-full rounded-lg border bg-white py-1.5 pl-12 pr-3 text-right text-base font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-2 sm:w-40 dark:bg-slate-800 dark:text-slate-100 ${
                  error
                    ? 'border-red-400 focus:ring-red-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200 dark:border-slate-600'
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
              className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <XIcon />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-1 sm:justify-end">
            <button
              type="button"
              onClick={startEdit}
              title="Editar precio"
              className="group inline-flex items-center gap-2 rounded-lg border border-transparent px-3 py-1.5 text-lg font-semibold tabular-nums text-slate-900 hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-100 dark:hover:border-slate-700 dark:hover:bg-slate-800"
            >
              {formatPrice(product.price, currency)}
              <PencilIcon className="h-4 w-4 text-slate-300 group-hover:text-indigo-500 dark:text-slate-600" />
            </button>
            <button
              type="button"
              onClick={() => onBulkProduct(product.id)}
              aria-label={`Ajustar porcentaje de ${product.name}`}
              title="Ajustar por porcentaje"
              className="rounded-lg p-2 text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-600 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-400"
            >
              <PercentIcon />
            </button>
            <button
              type="button"
              onClick={() => onDelete(product)}
              aria-label={`Eliminar ${product.name}`}
              title="Eliminar producto"
              className="rounded-lg p-2 text-slate-300 hover:bg-red-50 hover:text-red-600 dark:text-slate-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
            >
              <TrashIcon />
            </button>
          </div>
        )}

        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
        {!error && isDirty && (
          <p className="text-xs text-amber-700 dark:text-amber-400">Sin guardar · Enter guarda, Esc cancela</p>
        )}
      </div>
    </li>
  );
}
