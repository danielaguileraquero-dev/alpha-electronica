import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { construirPaginas } from "@/lib/paginacion";
import { construirQuery } from "@/lib/url";

export function PaginacionOrdenes({
  pagina,
  totalPaginas,
  desde,
  hasta,
  total,
  baseParams,
}: {
  pagina: number;
  totalPaginas: number;
  desde: number;
  hasta: number;
  total: number;
  baseParams: Record<string, string>;
}) {
  const hrefPagina = (p: number) =>
    `/admin/ordenes?${construirQuery(baseParams, { page: String(p) })}`;

  return (
    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
      <span>
        {desde + 1}–{Math.min(hasta + 1, total)} de {total} órdenes
      </span>
      <div className="flex items-center gap-1">
        {pagina > 1 && (
          <Link
            href={hrefPagina(pagina - 1)}
            aria-label="Página anterior"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
        )}

        {construirPaginas(pagina, totalPaginas).map((p, i) =>
          p === "…" ? (
            <span key={`hueco-${i}`} className="px-2 text-slate-400">
              …
            </span>
          ) : (
            <Link
              key={p}
              href={hrefPagina(p)}
              aria-current={p === pagina ? "page" : undefined}
              className={
                p === pagina
                  ? "flex h-8 w-8 items-center justify-center rounded-md bg-brand-primary text-sm font-medium text-white"
                  : "flex h-8 w-8 items-center justify-center rounded-md text-sm text-slate-600 hover:bg-white"
              }
            >
              {p}
            </Link>
          ),
        )}

        {pagina < totalPaginas && (
          <Link
            href={hrefPagina(pagina + 1)}
            className="ml-1 inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-slate-600 hover:bg-white"
          >
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
