import { useState } from 'react';
import Modal from './Modal';
import { parsePrice } from '../utils/price';

export default function AddProductModal({ categories, initialCategory, onAdd, onClose }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(
    initialCategory && initialCategory !== 'all' ? initialCategory : categories[0]?.id ?? 'almacen',
  );
  const [priceInput, setPriceInput] = useState('');
  const [sku, setSku] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Ingresá el nombre del producto');
      return;
    }
    const price = parsePrice(priceInput);
    if (price === null) {
      setError('Ingresá un precio válido mayor o igual a 0');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onAdd({ name, category, price, sku });
      onClose();
    } catch {
      setError('No se pudo guardar el producto en Firebase');
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title="Nuevo producto"
      description="Agregá un producto con su clase y precio inicial."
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
            form="add-product-form"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting ? 'Guardando…' : 'Agregar producto'}
          </button>
        </>
      }
    >
      <form id="add-product-form" onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Nombre</span>
          <input
            type="text"
            autoFocus
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
            placeholder="Ej: Aceite de oliva 500 ml"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Clase / Categoría</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.currency})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Precio</span>
            <input
              type="text"
              inputMode="decimal"
              value={priceInput}
              onChange={(event) => {
                setPriceInput(event.target.value);
                setError('');
              }}
              placeholder="Ej: 2500"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">SKU / Código (opcional)</span>
          <input
            type="text"
            value={sku}
            onChange={(event) => setSku(event.target.value)}
            placeholder="Ej: ALM-010"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </label>

        {error && <p className="text-xs text-red-600">{error}</p>}
      </form>
    </Modal>
  );
}
