import { PercentIcon, DownloadIcon, ResetIcon } from './icons';

function SaveStatus({ pendingCount, lastSavedAt }) {
  if (pendingCount > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
        <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
        {pendingCount === 1 ? '1 edición sin guardar' : `${pendingCount} ediciones sin guardar`}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      {lastSavedAt
        ? `Guardado ${lastSavedAt.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`
        : 'Guardado automático'}
    </span>
  );
}

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';

export default function Header({
  pendingCount,
  lastSavedAt,
  modifiedCount,
  sessionCount,
  onAdd,
  onBulk,
  onExport,
  onReset,
  onLogout,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Gestor de precios</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <SaveStatus pendingCount={pendingCount} lastSavedAt={lastSavedAt} />
          <span>
            <strong className="font-semibold text-amber-700">{modifiedCount}</strong> modificados vs. original
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold text-indigo-700">{sessionCount}</strong> en esta sesión
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        <button type="button" onClick={onAdd} className={`${buttonBase} bg-emerald-600 text-white hover:bg-emerald-700`}>
          <span>+ Producto</span>
        </button>
        <button type="button" onClick={onBulk} className={`${buttonBase} bg-indigo-600 text-white hover:bg-indigo-700`}>
          <PercentIcon />
          <span>Ajuste<span className="hidden sm:inline"> masivo</span></span>
        </button>
        <button
          type="button"
          onClick={onExport}
          className={`${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}
        >
          <DownloadIcon />
          Exportar
        </button>
        <button
          type="button"
          onClick={onReset}
          className={`${buttonBase} border border-slate-300 bg-white text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700`}
          title="Restablecer precios iniciales"
        >
          <ResetIcon />
          <span>Restablecer</span>
        </button>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className={`${buttonBase} border border-slate-300 bg-white text-slate-600 hover:bg-slate-50`}
            title="Cerrar sesión"
          >
            Salir
          </button>
        )}
      </div>
    </div>
  );
}
