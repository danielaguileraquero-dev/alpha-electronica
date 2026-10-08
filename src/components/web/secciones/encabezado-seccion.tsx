import type { ReactNode } from "react";

// Antetítulo en rojo y mayúsculas, y título de sección. Van por separado
// para que cada sección mantenga su propia separación entre ellos.
export function EtiquetaSeccion({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm font-semibold tracking-widest text-brand-primary uppercase">{children}</p>
  );
}

export function TituloSeccion({
  children,
  oscuro = false,
  className = "",
}: {
  children: ReactNode;
  /** Sobre fondo oscuro, el título va en blanco. */
  oscuro?: boolean;
  className?: string;
}) {
  return (
    <h2
      className={`text-3xl font-semibold md:text-4xl ${
        oscuro ? "text-white" : "text-neutral-900"
      } ${className}`}
    >
      {children}
    </h2>
  );
}

// Cabecera centrada que abre las secciones de la home.
export function EncabezadoCentrado({ etiqueta, titulo }: { etiqueta: string; titulo: string }) {
  return (
    <div className="mx-auto w-[90%] max-w-[1600px] text-center">
      <EtiquetaSeccion>{etiqueta}</EtiquetaSeccion>
      <TituloSeccion className="mt-3">{titulo}</TituloSeccion>
    </div>
  );
}
