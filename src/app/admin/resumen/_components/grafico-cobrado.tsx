import { formatearEuros } from "@/lib/formato";
import { mesCorto, nombreMes, type FilaResumen } from "@/lib/ordenes/resumen";

// Barras del cobrado por mes, del más antiguo al actual. El mes en curso va
// en rojo de marca y con su importe; el resto se lee al pasar el ratón (y en
// la tabla de al lado, que tiene todas las cifras).
export function GraficoCobrado({ filas }: { filas: FilaResumen[] }) {
  const meses = [...filas].reverse();
  const maximo = Math.max(...meses.map((f) => f.cobrado), 0);
  const actual = meses.at(-1)?.mes;

  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <figcaption className="mb-1 text-base font-semibold text-slate-900">
        Cobrado por mes
      </figcaption>
      <p className="mb-6 text-sm text-slate-500">
        Importe de las órdenes entregadas en cada mes
        {maximo > 0 ? `. El mejor mes: ${formatearEuros(maximo)}` : ""}
      </p>

      {maximo === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500">
          Todavía no hay órdenes entregadas en este periodo.
        </p>
      ) : (
        <div className="flex h-56 items-end gap-0.5 border-b border-slate-200 sm:gap-1.5">
          {meses.map((f) => {
            const esActual = f.mes === actual;
            const alto = Math.max((f.cobrado / maximo) * 100, f.cobrado > 0 ? 2 : 0);
            const texto = `${nombreMes(f.mes)}: ${formatearEuros(f.cobrado)}`;

            return (
              <div
                key={f.mes}
                className="group relative flex h-full flex-1 flex-col justify-end"
                title={texto}
                aria-label={texto}
                role="img"
              >
                <span
                  className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 -translate-y-full rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shadow-sm ${
                    esActual
                      ? "bg-slate-900 text-white"
                      : "hidden bg-slate-900 text-white group-hover:block"
                  }`}
                  style={{ bottom: `calc(${alto}% + 6px)` }}
                >
                  {formatearEuros(f.cobrado)}
                </span>
                <div
                  className={`mx-auto w-full max-w-10 rounded-t transition-colors ${
                    esActual ? "bg-brand-primary" : "bg-slate-300 group-hover:bg-slate-400"
                  }`}
                  style={{ height: `${alto}%` }}
                />
              </div>
            );
          })}
        </div>
      )}

      {maximo > 0 && (
        <div className="mt-2 flex gap-0.5 sm:gap-1.5">
          {meses.map((f) => (
            <span
              key={f.mes}
              className={`flex-1 text-center text-xs ${
                f.mes === actual ? "font-semibold text-slate-900" : "text-slate-500"
              }`}
            >
              {mesCorto(f.mes)}
            </span>
          ))}
        </div>
      )}
    </figure>
  );
}
