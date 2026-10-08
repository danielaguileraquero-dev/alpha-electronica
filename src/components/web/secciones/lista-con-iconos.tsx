import type { LucideIcon } from "lucide-react";

export type ElementoConIcono = { icono: LucideIcon; titulo: string; texto: string };

// Lista de ventajas o pasos: icono en un cuadrado, título en negrita y texto.
// En rejilla (dos columnas desde sm) el texto va un punto más pequeño.
export function ListaConIconos({
  elementos,
  oscuro = false,
  rejilla = false,
  className = "",
}: {
  elementos: readonly ElementoConIcono[];
  /** Sobre fondo oscuro: cuadrado negro y textos claros. */
  oscuro?: boolean;
  rejilla?: boolean;
  className?: string;
}) {
  return (
    <ul
      className={`${rejilla ? "grid grid-cols-1 gap-6 sm:grid-cols-2" : "flex flex-col gap-6"} ${className}`}
    >
      {elementos.map(({ icono: Icono, titulo, texto }) => (
        <li key={titulo} className="flex items-start gap-4">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
              oscuro ? "bg-neutral-900" : "bg-brand-primary-subtle"
            }`}
          >
            <Icono className="h-5 w-5 text-brand-primary" />
          </span>
          <div className="flex flex-col gap-1">
            <span className={`font-bold ${oscuro ? "text-white" : "text-neutral-900"}`}>
              {titulo}
            </span>
            <span
              className={`${rejilla ? "text-sm" : ""} ${oscuro ? "text-neutral-400" : "text-neutral-500"}`}
            >
              {texto}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
