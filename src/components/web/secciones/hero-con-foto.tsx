import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";

// En móvil el titular baja de tamaño: con 48 px ocupaba media pantalla.
const CLASES_TITULO =
  "text-[2rem] leading-tight font-bold text-white sm:text-5xl sm:leading-tight md:text-6xl";

// Hero de cabecera de las páginas públicas: foto panorámica (21:9) a todo lo
// ancho con un degradado negro para que se lea el texto de la izquierda.
// Con esa proporción, object-cover la llena con un recorte mínimo.
export function HeroConFoto({
  imagen,
  alt,
  etiqueta,
  titulo,
  subrayado = false,
  descripcion,
  acciones,
  children,
  alto = "normal",
  claseImagen = "object-cover",
}: {
  imagen: StaticImageData;
  alt: string;
  etiqueta: string;
  titulo: ReactNode;
  /** Línea roja corta bajo el título. */
  subrayado?: boolean;
  descripcion: ReactNode;
  /** Botones bajo la descripción. */
  acciones?: ReactNode;
  /** Contenido extra al final del bloque de texto. */
  children?: ReactNode;
  alto?: "normal" | "alto";
  claseImagen?: string;
}) {
  return (
    <section
      className={`relative w-full overflow-hidden bg-black md:aspect-21/9 md:max-h-200 ${
        alto === "alto" ? "min-h-175" : "min-h-150"
      }`}
    >
      <Image
        src={imagen}
        alt={alt}
        fill
        priority
        quality={90}
        className={claseImagen}
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/80 from-10% via-black/45 via-45% to-transparent to-80%" />
      {/* En móvil el texto ocupa todo el ancho y pisa la parte clara de la foto. */}
      <div className="absolute inset-0 bg-black/35 md:hidden" />

      <div className="absolute inset-0 flex items-center">
        <div className="mx-auto w-[90%] max-w-[1600px]">
          <div className="relative z-10 flex max-w-xl flex-col gap-5 sm:gap-6 md:max-w-2xl">
            <span className="text-sm font-semibold tracking-widest text-brand-primary uppercase sm:text-base">
              {etiqueta}
            </span>

            {subrayado ? (
              <div className="flex flex-col gap-3">
                <h1 className={CLASES_TITULO}>{titulo}</h1>
                <div className="h-1 w-14 rounded-full bg-brand-primary" />
              </div>
            ) : (
              <h1 className={CLASES_TITULO}>{titulo}</h1>
            )}

            <p className="text-base text-slate-300 sm:text-lg">{descripcion}</p>

            {acciones && <div className="flex flex-col gap-3 sm:flex-row">{acciones}</div>}

            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
