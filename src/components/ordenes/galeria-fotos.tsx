import type { ReactNode } from "react";
import type { FotoOrden } from "@/lib/ordenes/fotos-servidor";

// Miniaturas de las fotos de una orden; cada una abre la foto entera en otra
// pestaña. `acciones` permite añadir botones bajo cada foto (en el panel).
export function GaleriaFotos({
  fotos,
  acciones,
}: {
  fotos: FotoOrden[];
  acciones?: (foto: FotoOrden) => ReactNode;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {fotos.map((foto, i) => (
        <li key={foto.id} className="flex flex-col gap-1">
          <a
            href={foto.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block aspect-square overflow-hidden rounded-md border border-slate-200 bg-slate-100"
          >
            {/* URL firmada que caduca: no pasa por el optimizador de next/image. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={foto.url}
              alt={`Foto ${i + 1} del aparato`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </a>
          {acciones?.(foto)}
        </li>
      ))}
    </ul>
  );
}
