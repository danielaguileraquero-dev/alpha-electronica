import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";

// Banda negra a todo lo ancho con icono, texto y botones a la derecha. En
// móvil todo va centrado y apilado.
export function BandaOscura({
  imagen,
  alt,
  etiqueta,
  titulo,
  texto,
  acciones,
  id,
  className = "py-8 md:py-10",
}: {
  imagen: StaticImageData;
  alt: string;
  /** Antetítulo opcional sobre el título. */
  etiqueta?: string;
  titulo: string;
  texto: ReactNode;
  acciones: ReactNode;
  id?: string;
  /** Márgenes y relleno vertical de la sección. */
  className?: string;
}) {
  return (
    <section id={id} className={`w-full bg-neutral-950 ${className}`}>
      <div className="mx-auto flex w-[90%] max-w-[1600px] flex-col items-center gap-6 text-center md:flex-row md:gap-8 md:text-left">
        <Image src={imagen} alt={alt} width={128} height={128} className="h-32 w-32 shrink-0" />

        <div className="flex flex-col gap-2 md:flex-1">
          {etiqueta && (
            <p className="text-sm font-semibold tracking-widest text-brand-primary uppercase">
              {etiqueta}
            </p>
          )}
          <h2 className="text-2xl font-semibold text-white md:text-3xl">{titulo}</h2>
          <p className="max-w-3xl text-neutral-400">{texto}</p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row md:w-auto md:shrink-0">
          {acciones}
        </div>
      </div>
    </section>
  );
}

// Botones de las bandas oscuras: grandes y con borde.
export const CLASES_BOTON_BANDA_MARCA =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-brand-primary px-8 py-5 text-base font-medium text-brand-primary transition-colors hover:bg-brand-primary/10";

export const CLASES_BOTON_BANDA_CLARO =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-neutral-400 px-8 py-5 text-base font-medium text-white transition-colors hover:bg-white/10";
