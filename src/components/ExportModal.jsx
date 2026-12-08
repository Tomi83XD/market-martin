import { useMemo, useRef, useState } from 'react';
import Modal from './Modal';
import { CopyIcon, DownloadIcon } from './icons';
import { buildExportRows, copyToClipboard, downloadFile, toCSV, toJSON } from '../utils/export';

const FORMATS = {
  json: { label: 'JSON', extension: 'json', mime: 'application/json', build: toJSON },
  csv: { label: 'CSV', extension: 'csv', mime: 'text/csv', build: toCSV },
};

export default function ExportModal({ products, categories, onClose, onNotify }) {
  const [format, setFormat] = useState('json');
  const textareaRef = useRef(null);

  const rows = useMemo(() => buildExportRows(products, categories), [products, categories]);
  const content = useMemo(() => FORMATS[format].build(rows), [format, rows]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(content, textareaRef.current);
    onNotify(ok ? `${FORMATS[format].label} copiado al portapapeles` : 'No se pudo copiar');
  };

  const handleDownload = () => {
    const date = new Date().toISOString().slice(0, 10);
    const { extension, mime } = FORMATS[format];
    downloadFile(content, `catalogo-precios-${date}.${extension}`, mime);
    onNotify('Archivo descargado');
  };

  return (
    <Modal
      title="Exportar catálogo"
      description={`${rows.length} productos con precios actualizados.`}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <CopyIcon />
            Copiar
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <DownloadIcon />
            Descargar .{FORMATS[format].extension}
          </button>
        </>
      }
    >
      <div className="mb-3 flex gap-1 rounded-lg bg-slate-100 p-1">
        {Object.entries(FORMATS).map(([key, { label }]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFormat(key)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              format === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        readOnly
        value={content}
        spellCheck={false}
        className="h-72 w-full resize-none rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:outline-none"
      />
    </Modal>
  );
}
