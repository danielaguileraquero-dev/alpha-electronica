import Image, { type StaticImageData } from "next/image";
import { CircleCheck, type LucideIcon } from "lucide-react";

type Fondo = "claro" | "oscuro";

const COLORES: Record<Fondo, { seccion: string; titulo: string; parrafo: string; punto: string }> = {
  claro: {
    seccion: "bg-white",
    titulo: "text-neutral-900",
    parrafo: "text-neutral-500",
    punto: "text-neutral-700",
  },
  oscuro: {
    seccion: "bg-neutral-950",
    titulo: "text-white",
    parrafo: "text-neutral-400",
    punto: "text-neutral-300",
  },
};

// Bloque de una categoría de servicio: foto a un lado y texto con su lista de
// trabajos al otro. Se alterna el lado de la foto y el fondo entre bloques.
// El id permite enlazar a cada categoría desde la home (/servicios#moviles).
export function BloqueCategoria({
  id,
  imagen,
  alt,
  icono: Icono,
  titulo,
  parrafo,
  puntos,
  imagenALaDerecha,
  fondo,
}: {
  id: string;
  imagen: StaticImageData;
  alt: string;
  icono: LucideIcon;
  titulo: string;
  parrafo: string;
  puntos: string[];
  imagenALaDerecha: boolean;
  fondo: Fondo;
}) {
  const colores = COLORES[fondo];

  return (
    <section id={id} className={`scroll-mt-20 py-16 md:py-24 ${colores.seccion}`}>
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div
            className={`relative h-64 w-full overflow-hidden rounded-xl md:h-auto ${
              imagenALaDerecha ? "md:order-2" : "md:order-1"
            }`}
          >
            <Image
              src={imagen}
              alt={alt}
              fill
              className="object-cover"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>

          <div
            className={`flex flex-col justify-center gap-6 p-8 md:p-12 ${
              imagenALaDerecha ? "md:order-1" : "md:order-2"
            }`}
          >
            <div className="flex items-center gap-3">
              <Icono className="h-10 w-10 shrink-0 text-brand-primary" />
              <h2 className={`text-2xl font-semibold md:text-3xl ${colores.titulo}`}>{titulo}</h2>
            </div>

            <p className={colores.parrafo}>{parrafo}</p>

            <ul className="flex flex-col gap-3">
              {puntos.map((punto) => (
                <li key={punto} className="flex items-start gap-3">
                  <CircleCheck className="h-5 w-5 shrink-0 text-brand-primary" />
                  <span className={colores.punto}>{punto}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
