import type { OrdenEnlazada } from "@/lib/ordenes/listado";
import { EnlacesOrdenes } from "./enlaces-ordenes";

// Confirmación tras dar de alta una orden (?creado=…), con el aviso de
// garantía si su número de serie ya había pasado por el taller.
export function AvisoOrdenCreada({
  numero,
  duplicados,
  fallaComprobacionSerie,
}: {
  numero: string | null;
  duplicados: OrdenEnlazada[];
  fallaComprobacionSerie: boolean;
}) {
  return (
    <>
      {numero && (
        <div className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          Orden nº {numero} guardada.
          {duplicados.length > 0 && (
            <span className="ml-1 text-amber-800">
              Este número de serie ya pasó por aquí antes: <EnlacesOrdenes ordenes={duplicados} />
            </span>
          )}
        </div>
      )}

      {fallaComprobacionSerie && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No se ha podido comprobar el historial de este número de serie. Compruébalo a mano
          antes de continuar.
        </div>
      )}
    </>
  );
}
