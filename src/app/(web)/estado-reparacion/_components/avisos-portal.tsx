import Link from "next/link";
import { ChevronRight, CircleHelp, Clock, Package, Wrench, type LucideIcon } from "lucide-react";

type Pendiente = { total: number; ordenId: string | null };

const plural = (n: number, singular: string, varios: string) => (n === 1 ? singular : varios);

// Resumen del portal. Sin avisos por email, las dos primeras tarjetas son la
// forma en que el servicio técnico se entera de que tiene algo pendiente:
// cuando hay algo, se destacan y llevan a la orden más antigua de su tipo.
export function AvisosPortal({
  presupuestos,
  destinos,
  enTaller,
  listas,
}: {
  presupuestos: Pendiente;
  destinos: Pendiente;
  enTaller: number;
  listas: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <TarjetaAccion
        pendiente={presupuestos}
        icono={Clock}
        etiqueta={plural(
          presupuestos.total,
          "presupuesto por responder",
          "presupuestos por responder",
        )}
        accion="Responder"
        franja="border-l-amber-400"
        destacada="border-amber-300 bg-amber-50 hover:bg-amber-100"
        colorIcono="bg-amber-100 text-amber-700"
      />
      <TarjetaAccion
        pendiente={destinos}
        icono={CircleHelp}
        etiqueta={plural(destinos.total, "aparato por decidir", "aparatos por decidir")}
        accion="Decidir qué hacer"
        franja="border-l-orange-400"
        destacada="border-orange-300 bg-orange-50 hover:bg-orange-100"
        colorIcono="bg-orange-100 text-orange-700"
      />
      <TarjetaDato
        total={enTaller}
        icono={Wrench}
        etiqueta="En el taller"
        detalle="Aceptadas o en reparación"
        franja="border-l-indigo-500"
        colorIcono="bg-indigo-100 text-indigo-700"
      />
      <TarjetaDato
        total={listas}
        icono={Package}
        etiqueta="Listas para recoger"
        detalle="Terminadas o para devolver"
        franja="border-l-green-500"
        colorIcono="bg-green-100 text-green-700"
      />
    </div>
  );
}

function Contenido({
  total,
  icono: Icono,
  etiqueta,
  detalle,
  colorIcono,
}: {
  total: number;
  icono: LucideIcon;
  etiqueta: string;
  detalle: string;
  colorIcono: string;
}) {
  return (
    <>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${colorIcono}`}
      >
        <Icono className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-3xl leading-none font-semibold text-slate-900 tabular-nums">{total}</p>
        <p className="mt-1.5 text-sm font-medium text-slate-700">{etiqueta}</p>
        <p className="text-xs text-slate-500">{detalle}</p>
      </div>
    </>
  );
}

const CLASES_BASE = "flex items-center gap-4 rounded-xl border border-l-4 px-5 py-5 shadow-sm";

function TarjetaAccion({
  pendiente,
  icono,
  etiqueta,
  accion,
  franja,
  destacada,
  colorIcono,
}: {
  pendiente: Pendiente;
  icono: LucideIcon;
  etiqueta: string;
  accion: string;
  franja: string;
  destacada: string;
  colorIcono: string;
}) {
  if (pendiente.total > 0 && pendiente.ordenId) {
    return (
      <Link
        href={`/estado-reparacion/${pendiente.ordenId}`}
        className={`group ${CLASES_BASE} transition-colors ${franja} ${destacada}`}
      >
        <Contenido
          total={pendiente.total}
          icono={icono}
          etiqueta={etiqueta}
          detalle={`${accion}, empezando por el más antiguo`}
          colorIcono={colorIcono}
        />
        <ChevronRight className="ml-auto h-5 w-5 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5" />
      </Link>
    );
  }

  return (
    <div className={`${CLASES_BASE} border-slate-200 bg-white ${franja}`}>
      <Contenido
        total={0}
        icono={icono}
        etiqueta={etiqueta}
        detalle="Nada pendiente"
        colorIcono="bg-slate-100 text-slate-500"
      />
    </div>
  );
}

function TarjetaDato({
  total,
  icono,
  etiqueta,
  detalle,
  franja,
  colorIcono,
}: {
  total: number;
  icono: LucideIcon;
  etiqueta: string;
  detalle: string;
  franja: string;
  colorIcono: string;
}) {
  return (
    <div className={`${CLASES_BASE} border-slate-200 bg-white ${franja}`}>
      <Contenido
        total={total}
        icono={icono}
        etiqueta={etiqueta}
        detalle={detalle}
        colorIcono={colorIcono}
      />
    </div>
  );
}
