import type { ReactNode } from "react";
import { Info } from "lucide-react";

// Columna lateral de los formularios de alta: explica qué pasa al guardar.
export function AyudaFormulario({ titulo, puntos }: { titulo: string; puntos: ReactNode[] }) {
  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-0">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-primary-subtle text-brand-primary">
          <Info className="h-4 w-4" />
        </span>
        <h2 className="text-base font-semibold text-slate-900">{titulo}</h2>
      </div>
      <ul className="flex flex-col gap-3 text-sm text-slate-600">
        {puntos.map((punto, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
            <span>{punto}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

// Bloque de campos con título dentro de un formulario.
export function GrupoCampos({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-4">
        <span className="block text-base font-semibold text-slate-900">{titulo}</span>
        {descripcion && <span className="block text-sm text-slate-500">{descripcion}</span>}
      </legend>
      {children}
    </fieldset>
  );
}
