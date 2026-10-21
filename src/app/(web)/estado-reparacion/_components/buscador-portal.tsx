import Link from "next/link";

// Formulario GET: la búsqueda queda en la URL (?q=) y se puede compartir o
// volver atrás con el navegador.
export function BuscadorPortal({ q }: { q: string }) {
  return (
    <form
      method="GET"
      action="/estado-reparacion"
      className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
    >
      <label htmlFor="buscar-portal" className="sr-only">
        Buscar en mis órdenes
      </label>
      <input
        id="buscar-portal"
        name="q"
        type="search"
        defaultValue={q}
        placeholder="Descripción, nº de serie, tu referencia..."
        className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 focus:border-slate-500 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-md bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800"
      >
        Buscar
      </button>
      {q && (
        <Link
          href="/estado-reparacion"
          className="rounded-md border border-slate-300 px-4 py-3 text-center text-sm text-slate-600 hover:bg-slate-50"
        >
          Limpiar
        </Link>
      )}
    </form>
  );
}
