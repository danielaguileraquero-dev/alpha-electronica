import {
  ESTADOS_ORDEN,
  ESTADOS_PRESUPUESTO,
  type EstadoOrden,
  type EstadoPresupuesto,
} from "@/lib/ordenes/estados";

// Con punto: listados. Sin punto: fichas e historial.
export function InsigniaEstadoOrden({
  estado,
  conPunto = false,
}: {
  estado: EstadoOrden;
  conPunto?: boolean;
}) {
  const { etiqueta, punto, fondo, texto } = ESTADOS_ORDEN[estado];

  if (conPunto) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${fondo} ${texto}`}
      >
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${punto}`} />
        {etiqueta}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${fondo} ${texto}`}
    >
      {etiqueta}
    </span>
  );
}

export function InsigniaEstadoPresupuesto({ estado }: { estado: EstadoPresupuesto }) {
  const { etiqueta, fondo, texto } = ESTADOS_PRESUPUESTO[estado];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${fondo} ${texto}`}
    >
      {etiqueta}
    </span>
  );
}
