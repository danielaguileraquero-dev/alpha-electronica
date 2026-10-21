import type { ReactNode } from "react";
import { CLASES_TARJETA, CLASES_TITULO_TARJETA } from "@/components/ui/estilos-tarjeta";
import { formatearEuros, formatearFecha } from "@/lib/formato";

export type DatosAparatoPortal = {
  descripcion: string;
  num_serie: string | null;
  averia: string | null;
  reparacion: string | null;
  fecha_entrada: string | null;
  fecha_salida: string | null;
  monto_final: number | null;
};

function Dato({
  etiqueta,
  children,
  ancho = false,
}: {
  etiqueta: string;
  children: ReactNode;
  ancho?: boolean;
}) {
  return (
    <div className={ancho ? "sm:col-span-2" : undefined}>
      <dt className="text-slate-500">{etiqueta}</dt>
      <dd className={`text-slate-900 ${ancho ? "whitespace-pre-wrap" : ""}`}>{children}</dd>
    </div>
  );
}

export function DatosAparato({ orden }: { orden: DatosAparatoPortal }) {
  return (
    <section className={CLASES_TARJETA}>
      <h2 className={CLASES_TITULO_TARJETA}>Datos del aparato</h2>
      <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <Dato etiqueta="Descripción">{orden.descripcion}</Dato>
        <Dato etiqueta="Número de serie">{orden.num_serie ?? "—"}</Dato>
        <Dato etiqueta="Avería">{orden.averia ?? "—"}</Dato>
        <Dato etiqueta="Fecha de entrada">{formatearFecha(orden.fecha_entrada)}</Dato>
        {orden.reparacion && (
          <Dato etiqueta="Qué se ha hecho" ancho>
            {orden.reparacion}
          </Dato>
        )}
        {orden.fecha_salida && (
          <Dato etiqueta="Fecha de salida">{formatearFecha(orden.fecha_salida)}</Dato>
        )}
        {orden.monto_final !== null && (
          <Dato etiqueta="Importe cobrado">{formatearEuros(orden.monto_final)}</Dato>
        )}
      </dl>
    </section>
  );
}
