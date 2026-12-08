import { useState } from 'react';
import Modal from './Modal';
import { CURRENCIES } from '../data/catalog';
import { CheckIcon, PencilIcon, TrashIcon, XIcon } from './icons';

export default function ManageCategoriesModal({ categories, counts, onAdd, onRename, onDelete, onClose }) {
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState('ARS');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Ingresá el nombre de la clase');
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      setError('Ya existe una clase con ese nombre');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onAdd({ name: trimmed, currency });
      setName('');
    } catch {
      setError('No se pudo crear la clase');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditDraft(cat.name);
    setError('');
  };

  const saveEdit = async (cat) => {
    const trimmed = editDraft.trim();
    if (!trimmed) {
      setError('El nombre de la clase no puede estar vacío');
      return;
    }
    if (trimmed !== cat.name) {
      await onRename(cat.id, trimmed);
    }
    setEditingId(null);
  };

  const handleDelete = async (category) => {
    const productCount = counts[category.id] ?? 0;
    const msg = productCount
      ? `¿Borrar la clase "${category.name}"? Tiene ${productCount} producto(s) asociado(s).`
      : `¿Borrar la clase "${category.name}"?`;
    if (!window.confirm(msg)) return;
    await onDelete(category.id);
  };

  return (
    <Modal
      title="Administrar clases"
      description="Creá, renombrá o borrá las clases / categorías de tus productos."
      onClose={onClose}
      footer={
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Cerrar
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="mb-5 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          autoFocus
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError('');
          }}
          placeholder="Nueva clase (ej: Bebidas)"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        />
        <select
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          {CURRENCIES.map((cur) => (
            <option key={cur} value={cur}>
              {cur}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Agregar
        </button>
      </form>
      {error && <p className="mb-3 text-xs text-red-600 dark:text-red-400">{error}</p>}

      {categories.length ? (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
          {categories.map((cat) => (
            <li key={cat.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              {editingId === cat.id ? (
                <div className="flex flex-1 items-center gap-1.5">
                  <input
                    type="text"
                    autoFocus
                    value={editDraft}
                    onChange={(event) => setEditDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        saveEdit(cat);
                      } else if (event.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(cat)}
                    aria-label="Guardar nombre"
                    className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                  >
                    <CheckIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    aria-label="Cancelar"
                    className="rounded-lg border border-slate-300 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <XIcon />
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{cat.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {cat.currency} · {counts[cat.id] ?? 0} productos
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      aria-label={`Renombrar ${cat.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-400"
                    >
                      <PencilIcon />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      aria-label={`Borrar ${cat.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Todavía no hay clases creadas. Agregá una arriba.
        </p>
      )}
    </Modal>
  );
}
