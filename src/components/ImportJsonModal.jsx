import { useMemo, useRef, useState } from 'react';
import Modal from './Modal';
import { CopyIcon, DownloadIcon, UploadIcon } from './icons';
import { copyToClipboard, downloadFile } from '../utils/export';
import { formatPrice } from '../utils/price';
import {
  IMPORT_TEMPLATE,
  importCatalogToFirestore,
  parseAndValidateCatalogJson,
} from '../services/catalogImportService';

const TEMPLATE_TEXT = JSON.stringify(IMPORT_TEMPLATE, null, 2);

export default function ImportJsonModal({ existingCategories, existingProducts, onClose, onNotify }) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parsed, setParsed] = useState(null);
  const [mode, setMode] = useState('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const categoryNameMap = useMemo(() => {
    const map = new Map();
    if (parsed?.categories) {
      parsed.categories.forEach((c) => map.set(c.id, c));
    }
    return map;
  }, [parsed]);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      setFileName(file.name);
      setParsed({ fatalError: 'Seleccioná un archivo con extensión .json.' });
      return;
    }

    try {
      const text = await file.text();
      setFileName(file.name);
      setParsed(parseAndValidateCatalogJson(text));
      setSubmitError('');
      setProgress(null);
    } catch {
      setParsed({ fatalError: 'No se pudo leer el archivo seleccionado.' });
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleCopyTemplate = async () => {
    const ok = await copyToClipboard(TEMPLATE_TEXT);
    onNotify(ok ? 'Plantilla JSON copiada al portapapeles' : 'No se pudo copiar la plantilla');
  };

  const handleDownloadTemplate = () => {
    downloadFile(TEMPLATE_TEXT, 'plantilla-catalogo.json', 'application/json');
    onNotify('Plantilla descargada');
  };

  const canImport =
    parsed &&
    !parsed.fatalError &&
    parsed.products.length > 0 &&
    (mode !== 'replace' || confirmReplace) &&
    !uploading;

  const handleImport = async () => {
    if (!canImport) return;
    if (
      mode === 'replace' &&
      !window.confirm('Se borrarán todas las clases y productos actuales de Firestore antes de subir el JSON. ¿Continuar?')
    ) {
      return;
    }

    setUploading(true);
    setSubmitError('');
    setProgress({ currentBatch: 0, totalBatches: 1, processedOps: 0, totalOps: 1 });

    try {
      const result = await importCatalogToFirestore({
        categories: parsed.categories,
        products: parsed.products,
        mode,
        existingCategories,
        existingProducts,
        onProgress: setProgress,
      });
      onNotify(
        `Importación completa: ${result.categoriesCount} clases y ${result.productsCount} artículos subidos.`,
      );
      onClose();
    } catch (err) {
      setSubmitError(err?.message || 'Error al subir el catálogo a Firestore.');
      setUploading(false);
    }
  };

  const previewRows = parsed?.products?.slice(0, 5) ?? [];
  const percent = progress?.totalOps ? Math.round((progress.processedOps / progress.totalOps) * 100) : 0;

  return (
    <Modal
      title="Importar catálogo JSON"
      description="Subí clases y artículos directamente a Firestore desde un archivo .json."
      onClose={uploading ? () => {} : onClose}
      footer={
        <>
          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!canImport}
            onClick={handleImport}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <UploadIcon />
            {uploading ? 'Subiendo…' : 'Confirmar e importar'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/60">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            ¿Necesitás un ejemplo de estructura?
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopyTemplate}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <CopyIcon className="h-3.5 w-3.5" />
              Copiar plantilla
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Descargar
            </button>
          </div>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
            dragging
              ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
              : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(event) => handleFile(event.target.files?.[0])}
            className="hidden"
          />
          <UploadIcon className="mb-2 h-6 w-6 text-indigo-500" />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
            {fileName ? fileName : 'Seleccioná o arrastrá tu archivo .json acá'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {fileName ? 'Tocá para cambiar el archivo' : 'Soporta categorías y lista de productos'}
          </p>
        </div>

        {parsed?.fatalError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            {parsed.fatalError}
          </div>
        )}

        {parsed && !parsed.fatalError && (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {parsed.categories.length}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Clases detectadas</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {parsed.products.length}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Artículos válidos</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-800/60">
                <p
                  className={`text-lg font-bold tabular-nums ${
                    parsed.errors.length ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                  }`}
                >
                  {parsed.errors.length}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Filas inválidas</p>
              </div>
            </div>

            {parsed.autoCreatedCategories.length > 0 && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300">
                Se crearán automáticamente {parsed.autoCreatedCategories.length} clase(s) no declaradas:{' '}
                <span className="font-semibold">
                  {parsed.autoCreatedCategories.map((c) => c.name).join(', ')}
                </span>
              </div>
            )}

            {parsed.errors.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                <p className="font-semibold">Advertencias de validación:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {parsed.errors.slice(0, 5).map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
                {parsed.errors.length > 5 && <p className="mt-1">y {parsed.errors.length - 5} más…</p>}
              </div>
            )}

            {previewRows.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/80 dark:text-slate-400">
                    <tr>
                      <th className="px-3 py-2 font-medium">Artículo</th>
                      <th className="px-3 py-2 font-medium">Clase</th>
                      <th className="px-3 py-2 text-right font-medium">Precio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {previewRows.map((item, idx) => {
                      const cat = categoryNameMap.get(item.category);
                      return (
                        <tr key={idx}>
                          <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-100">
                            {item.name}
                            {item.sku && (
                              <span className="ml-1.5 font-mono text-[10px] text-slate-400">{item.sku}</span>
                            )}
                          </td>
                          <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{cat?.name ?? item.category}</td>
                          <td className="px-3 py-2 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatPrice(item.price, cat?.currency ?? 'ARS')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {parsed.products.length > previewRows.length && (
                  <p className="border-t border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                    Mostrando {previewRows.length} de {parsed.products.length} artículos válidos.
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Modo de importación
              </p>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                <input
                  type="radio"
                  name="import-mode"
                  checked={mode === 'merge'}
                  onChange={() => {
                    setMode('merge');
                    setConfirmReplace(false);
                  }}
                  className="mt-1 accent-indigo-600"
                />
                <span>
                  <strong className="font-medium text-slate-900 dark:text-slate-100">
                    Agregar / Actualizar (merge)
                  </strong>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Crea los nuevos y actualiza si coincide el ID, SKU o nombre + clase.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                <input
                  type="radio"
                  name="import-mode"
                  checked={mode === 'replace'}
                  onChange={() => setMode('replace')}
                  className="mt-1 accent-red-600"
                />
                <span>
                  <strong className="font-medium text-red-700 dark:text-red-400">Reemplazar catálogo</strong>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Borra todas las clases y productos actuales en Firestore antes de subir los nuevos.
                  </span>
                </span>
              </label>

              {mode === 'replace' && (
                <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
                  <input
                    type="checkbox"
                    checked={confirmReplace}
                    onChange={(event) => setConfirmReplace(event.target.checked)}
                    className="accent-red-600"
                  />
                  Confirmo que quiero borrar el catálogo actual y reemplazarlo.
                </label>
              )}
            </div>
          </>
        )}

        {uploading && progress && (
          <div className="space-y-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 dark:border-indigo-900 dark:bg-indigo-950/40">
            <div className="flex justify-between text-xs font-medium text-indigo-800 dark:text-indigo-300">
              <span>
                Subiendo lote {Math.max(1, progress.currentBatch)} de {progress.totalBatches}…
              </span>
              <span className="tabular-nums">{percent}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-indigo-200 dark:bg-indigo-900">
              <div className="h-full bg-indigo-600 transition-all" style={{ width: `${percent}%` }} />
            </div>
          </div>
        )}

        {submitError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            {submitError}
          </div>
        )}
      </div>
    </Modal>
  );
}
