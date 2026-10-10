import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import { EtiquetaSeccion, TituloSeccion } from "@/components/web/secciones/encabezado-seccion";
import { ListaConIconos, type ElementoConIcono } from "@/components/web/secciones/lista-con-iconos";

// Sección de la página de arcade: texto con su lista a la izquierda y fotos
// a la derecha (más anchas que el texto en escritorio).
export function SeccionArcade({
  etiqueta,
  titulo,
  parrafo,
  puntos,
  children,
}: {
  etiqueta: string;
  titulo: string;
  parrafo: string;
  puntos: readonly ElementoConIcono[];
  /** Las fotos de la columna derecha. */
  children: ReactNode;
}) {
  return (
    <section className="bg-white py-8 md:py-10">
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,1fr)_1.6fr] md:gap-12">
          <div className="flex flex-col gap-6">
            <EtiquetaSeccion>{etiqueta}</EtiquetaSeccion>
            <TituloSeccion>{titulo}</TituloSeccion>
            <p className="text-neutral-500">{parrafo}</p>
            <ListaConIconos elementos={puntos} className="mt-2" />
          </div>

          {children}
        </div>
      </div>
    </section>
  );
}

type Foto = { imagen: StaticImageData; alt: string };

// Clases literales para que Tailwind las genere.
const REJILLA_SECUNDARIAS: Record<2 | 3, { rejilla: string; sizes: string }> = {
  2: { rejilla: "grid-cols-2 sm:grid-rows-2", sizes: "(min-width: 768px) 15vw, 50vw" },
  3: { rejilla: "grid-cols-3 sm:grid-rows-3", sizes: "(min-width: 768px) 15vw, 33vw" },
};

// Una foto grande y dos o tres pequeñas: en móvil las pequeñas van en fila
// debajo; desde sm, en columna a la derecha de la grande.
export function GaleriaFotos({
  principal,
  secundarias,
}: {
  principal: Foto;
  secundarias: [Foto, Foto] | [Foto, Foto, Foto];
}) {
  const { rejilla, sizes } = REJILLA_SECUNDARIAS[secundarias.length];

  return (
    <div className="flex flex-col gap-3 sm:grid sm:h-135 sm:grid-cols-2 md:h-150">
      <div className="relative h-72 overflow-hidden rounded-2xl bg-neutral-100 sm:h-auto">
        <Image
          src={principal.imagen}
          alt={principal.alt}
          fill
          className="object-cover"
          sizes="(min-width: 768px) 30vw, 50vw"
        />
      </div>

      <div className={`grid gap-3 sm:grid-cols-1 ${rejilla}`}>
        {secundarias.map((foto) => (
          <div
            key={foto.alt}
            className="relative h-28 overflow-hidden rounded-2xl bg-neutral-100 sm:h-auto"
          >
            <Image src={foto.imagen} alt={foto.alt} fill className="object-cover" sizes={sizes} />
          </div>
        ))}
      </div>
    </div>
  );
}
