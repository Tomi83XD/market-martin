import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon, SearchIcon, TagIcon, XIcon } from './icons';
import { normalizeText } from '../utils/price';

export default function CategoryFilter({ categories, counts, total, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const selectedCategory = useMemo(
    () => categories.find((cat) => cat.id === value) ?? null,
    [categories, value],
  );

  const filteredCategories = useMemo(() => {
    const term = normalizeText(filter.trim());
    if (!term) return categories;
    return categories.filter((cat) => normalizeText(cat.name).includes(term));
  }, [categories, filter]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setFilter('');
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [open]);

  const selectOption = (nextValue) => {
    onChange(nextValue);
    setOpen(false);
  };

  const selectedLabel = selectedCategory ? selectedCategory.name : 'Todas las clases';
  const selectedCount = selectedCategory ? (counts[selectedCategory.id] ?? 0) : total;

  return (
    <div ref={containerRef} className="relative w-full sm:w-64 sm:shrink-0">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
            selectedCategory
              ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500/70 dark:bg-indigo-950/50 dark:text-indigo-300'
              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600'
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            <TagIcon className="h-4 w-4 shrink-0 opacity-70" />
            <span className="truncate">{selectedLabel}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <span
              className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                selectedCategory
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300'
              }`}
            >
              {selectedCount}
            </span>
            <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>

        {selectedCategory && (
          <button
            type="button"
            onClick={() => selectOption('all')}
            aria-label="Limpiar filtro de clase"
            title="Ver todas las clases"
            className="shrink-0 rounded-lg border border-slate-300 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200"
          >
            <XIcon />
          </button>
        )}
      </div>

      {open && (
        <div
          role="listbox"
          aria-label="Filtrar por clase"
          className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg sm:w-72 dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="border-b border-slate-100 p-2 dark:border-slate-800">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Buscar clase…"
                aria-label="Buscar clase"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-800"
              />
              {filter && (
                <button
                  type="button"
                  onClick={() => setFilter('')}
                  aria-label="Limpiar búsqueda de clase"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <ul className="max-h-64 overflow-y-auto p-1">
            <li>
              <button
                type="button"
                role="option"
                aria-selected={value === 'all'}
                onClick={() => selectOption('all')}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                  value === 'all'
                    ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <CheckIcon className={`h-4 w-4 shrink-0 ${value === 'all' ? 'opacity-100' : 'opacity-0'}`} />
                  <span className="truncate">Todas las clases</span>
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {total}
                </span>
              </button>
            </li>

            {filteredCategories.map((cat) => {
              const active = value === cat.id;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => selectOption(cat.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                      active
                        ? 'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <CheckIcon className={`h-4 w-4 shrink-0 ${active ? 'opacity-100' : 'opacity-0'}`} />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      {counts[cat.id] ?? 0}
                    </span>
                  </button>
                </li>
              );
            })}

            {filteredCategories.length === 0 && (
              <li className="px-3 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                No se encontraron clases
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
