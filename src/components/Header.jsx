import { DownloadIcon, MoonIcon, PercentIcon, SunIcon, TagIcon, UploadIcon } from './icons';

function SaveStatus({ pendingCount, lastSavedAt }) {
  if (pendingCount > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
        {pendingCount === 1 ? '1 edición sin guardar' : `${pendingCount} ediciones sin guardar`}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      {lastSavedAt
        ? `Guardado ${lastSavedAt.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}`
        : 'Conectado a Firebase'}
    </span>
  );
}

const buttonBase =
  'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';

export default function Header({
  pendingCount,
  lastSavedAt,
  sessionCount,
  theme,
  onToggleTheme,
  onManageCategories,
  onAdd,
  onBulk,
  onImport,
  onExport,
  onLogout,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">Gestor de precios</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <SaveStatus pendingCount={pendingCount} lastSavedAt={lastSavedAt} />
          <span>
            <strong className="font-semibold text-indigo-700 dark:text-indigo-400">{sessionCount}</strong> en esta sesión
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onAdd}
          className={`${buttonBase} bg-emerald-600 text-white hover:bg-emerald-700`}
        >
          <span>+ Producto</span>
        </button>
        <button
          type="button"
          onClick={onManageCategories}
          className={`${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
        >
          <TagIcon />
          <span>Clases</span>
        </button>
        <button type="button" onClick={onBulk} className={`${buttonBase} bg-indigo-600 text-white hover:bg-indigo-700`}>
          <PercentIcon />
          <span>Ajuste</span>
        </button>
        <button
          type="button"
          onClick={onImport}
          className={`${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
        >
          <UploadIcon />
          <span>Importar JSON</span>
        </button>
        <button
          type="button"
          onClick={onExport}
          className={`${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
        >
          <DownloadIcon />
          <span className="hidden sm:inline">Exportar</span>
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Cambiar tema"
          title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          className={`${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className={`${buttonBase} border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700`}
            title="Cerrar sesión"
          >
            Salir
          </button>
        )}
      </div>
    </div>
  );
}
