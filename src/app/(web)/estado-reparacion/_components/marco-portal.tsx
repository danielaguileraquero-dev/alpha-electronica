import type { ReactNode } from "react";

// Estructura de las páginas del portal: franja negra de cabecera (el mismo
// negro de las portadas y el pie de la web) y el contenido sobre fondo claro,
// con el mismo ancho que el resto de la web.
export function MarcoPortal({
  antetitulo,
  titulo,
  descripcion,
  acciones,
  children,
}: {
  antetitulo: ReactNode;
  titulo: ReactNode;
  descripcion?: ReactNode;
  acciones?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-[70vh] bg-slate-50">
      <div className="bg-neutral-950">
        <div className="mx-auto flex w-[90%] max-w-[1600px] flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between md:py-10">
          <div className="min-w-0">
            <div className="mb-2 text-sm text-neutral-400">{antetitulo}</div>
            <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
              {titulo}
            </h1>
            {descripcion && <div className="mt-1.5 text-sm text-neutral-300">{descripcion}</div>}
          </div>
          {acciones && <div className="shrink-0">{acciones}</div>}
        </div>
      </div>

      <div className="mx-auto w-[90%] max-w-[1600px] py-8 md:py-10">{children}</div>
    </div>
  );
}
