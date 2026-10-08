import { formatearEuros } from "@/lib/formato";
import { ordenarLineas } from "@/lib/ordenes/presupuesto";

type Linea = {
  id: string;
  concepto: string;
  importe: number;
  grupo: string | null;
  seleccionada: boolean;
  orden_visual: number;
};

// Líneas de un presupuesto enviado, en el orden en que se crearon. Si ya se
// ha respondido, las no elegidas salen tachadas.
export function ListaLineasPresupuesto({
  lineas,
  respondido,
}: {
  lineas: readonly Linea[];
  respondido: boolean;
}) {
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {ordenarLineas(lineas).map((l) => {
        const tachada = respondido && !l.seleccionada;
        return (
          <li
            key={l.id}
            className={`flex items-center justify-between gap-2 ${
              tachada ? "text-slate-500 line-through" : "text-slate-900"
            }`}
          >
            <span>
              {l.concepto}
              {l.grupo && (
                <span className={`ml-1 text-xs ${respondido ? "" : "text-slate-500"}`}>
                  ({l.grupo})
                </span>
              )}
            </span>
            <span>{formatearEuros(l.importe)}</span>
          </li>
        );
      })}
    </ul>
  );
}
