import Image, { type StaticImageData } from "next/image";
import { BadgeCheck, CircuitBoard, Paintbrush } from "lucide-react";
import antes from "@/assets/images/arcade/restauracion-antes.webp";
import despues from "@/assets/images/arcade/restauracion-despues.webp";
import { SeccionArcade } from "./seccion-arcade";

const PUNTOS = [
  {
    icono: Paintbrush,
    titulo: "Restauración exterior",
    texto: "Limpieza, reparación y repintado de la estructura, vinilos y marquesinas.",
  },
  {
    icono: CircuitBoard,
    titulo: "Electrónica y controles",
    texto: "Revisión completa, reemplazo de componentes y restauración de mandos y botones.",
  },
  {
    icono: BadgeCheck,
    titulo: "Puesta a punto",
    texto: "Pruebas, ajustes y calibración para un funcionamiento perfecto.",
  },
];

function FotoEtiquetada({
  imagen,
  alt,
  etiqueta,
  claseEtiqueta,
}: {
  imagen: StaticImageData;
  alt: string;
  etiqueta: string;
  claseEtiqueta: string;
}) {
  return (
    <div className="relative inline-block h-fit w-fit overflow-hidden rounded-2xl bg-neutral-100">
      <Image src={imagen} alt={alt} className="h-75 w-auto sm:h-95 md:h-115" />
      <span
        className={`absolute top-2 rounded-full px-3 py-1 text-xs font-medium text-white sm:top-3 ${claseEtiqueta}`}
      >
        {etiqueta}
      </span>
    </div>
  );
}

export function Restauracion() {
  return (
    <SeccionArcade
      etiqueta="Restauración"
      titulo="Recuperamos máquinas con historia"
      parrafo="Cada recreativa original es única. Respetamos su esencia y la dejamos lista para disfrutar muchos años más."
      puntos={PUNTOS}
    >
      <div className="flex flex-col items-center justify-center gap-2 sm:flex-row">
        <FotoEtiquetada
          imagen={antes}
          alt="Recreativa antes de la restauración"
          etiqueta="Antes"
          claseEtiqueta="left-2 bg-neutral-900 sm:left-3"
        />
        <FotoEtiquetada
          imagen={despues}
          alt="Recreativa después de la restauración"
          etiqueta="Después"
          claseEtiqueta="right-2 bg-brand-primary sm:right-3"
        />
      </div>
    </SeccionArcade>
  );
}
