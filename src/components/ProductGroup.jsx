import { useEffect, useRef, useState } from 'react';
import ProductPriceRow from './ProductPriceRow';
import { CheckIcon, PencilIcon, PercentIcon, XIcon } from './icons';

export default function ProductGroup({
  category,
  items,
  sessionChanged,
  onSave,
  onSaveName,
  onRenameCategory,
  onDelete,
  onDirtyChange,
  onBulk,
}) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [nameError, setNameError] = useState('');
  const inputRef = useRef(null);

  const canRename = category.id !== 'sin-clase' && Boolean(onRenameCategory);
  const isDirty = editingName && nameDraft.trim() !== category.name;

  useEffect(() => {
    if (editingName) inputRef.current?.select();
  }, [editingName]);

  const startEdit = () => {
    if (!canRename) return;
    setNameDraft(category.name);
    setNameError('');
    setEditingName(true);
  };

  const cancel = () => {
    setEditingName(false);
    setNameError('');
  };

  const save = () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) {
      setNameError('El nombre no puede estar vacío');
      inputRef.current?.focus();
      return;
    }
    if (trimmed !== category.name) onRenameCategory(category.id, trimmed);
    setEditingName(false);
    setNameError('');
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
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/70">
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-2">
          {editingName ? (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <input
                  ref={inputRef}
                  type="text"
                  value={nameDraft}
                  onChange={(event) => {
                    setNameDraft(event.target.value);
                    setNameError('');
                  }}
                  onKeyDown={handleKeyDown}
                  onBlur={() => !isDirty && cancel()}
                  aria-label={`Nuevo nombre para clase ${category.name}`}
                  className={`rounded-lg border bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-800 dark:text-white ${
                    nameError
                      ? 'border-red-400 focus:ring-red-200'
                      : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200 dark:border-slate-600'
                  }`}
                />
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={save}
                  aria-label="Guardar nombre de clase"
                  title="Guardar (Enter)"
                  className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                >
                  <CheckIcon />
                </button>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={cancel}
                  aria-label="Cancelar edición de clase"
                  title="Cancelar (Esc)"
                  className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  <XIcon />
                </button>
              </div>
              {nameError && <p className="text-xs text-red-600 dark:text-red-400">{nameError}</p>}
            </div>
          ) : canRename ? (
            <button
              type="button"
              onClick={startEdit}
              title="Editar nombre de clase"
              className="group inline-flex items-center gap-1.5 rounded-md font-semibold text-slate-900 hover:text-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-white dark:hover:text-indigo-400"
            >
              <span>{category.name}</span>
              <PencilIcon className="h-3.5 w-3.5 text-slate-300 group-hover:text-indigo-500 dark:text-slate-600" />
            </button>
          ) : (
            <h2 className="font-semibold text-slate-900 dark:text-white">{category.name}</h2>
          )}
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {items.length} {items.length === 1 ? 'producto' : 'productos'} · {category.currency}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onBulk(category.id)}
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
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
