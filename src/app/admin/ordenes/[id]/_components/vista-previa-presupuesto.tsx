import { formatearEuros } from "@/lib/formato";
import { importeDeLinea, type calcularTotales } from "@/lib/ordenes/presupuesto";

// Así verá el servicio técnico el presupuesto al responderlo.
export function VistaPreviaPresupuesto({
  totales,
}: {
  totales: ReturnType<typeof calcularTotales>;
}) {
  const { obligatorias, grupos, opcionales } = totales;
  const vacio = !obligatorias.length && !grupos.length && !opcionales.length;

  return (
    <details className="rounded-md border border-slate-200 p-3">
      <summary className="cursor-pointer text-sm font-medium text-slate-700">
        Ver como lo verá el cliente
      </summary>
      <div className="mt-3 flex flex-col gap-3 text-sm text-slate-900">
        {obligatorias.map((l) => (
          <label key={l.clave} className="flex items-center gap-2">
            <input type="checkbox" checked disabled />
            {l.concepto} — {formatearEuros(importeDeLinea(l))}
          </label>
        ))}

        {grupos.map((g) => (
          <div key={g.nombre}>
            <p className="font-medium text-slate-700">Elige una opción</p>
            {g.lineas.map((l, i) => (
              <label key={l.clave} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`vista-previa-${g.nombre}`}
                  defaultChecked={i === 0}
                  disabled
                />
                {l.concepto} — {formatearEuros(importeDeLinea(l))}
              </label>
            ))}
          </div>
        ))}

        {opcionales.length > 0 && (
          <div>
            <p className="font-medium text-slate-700">Opcional</p>
            {opcionales.map((l) => (
              <label key={l.clave} className="flex items-center gap-2">
                <input type="checkbox" disabled />
                {l.concepto} — {formatearEuros(importeDeLinea(l))}
              </label>
            ))}
          </div>
        )}

        {vacio && <p className="text-slate-500">Añade alguna línea para ver la vista previa.</p>}
      </div>
    </details>
  );
}
