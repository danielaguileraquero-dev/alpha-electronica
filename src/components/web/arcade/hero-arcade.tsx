import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import hero from "@/assets/images/arcade/hero.webp";
import { HeroConFoto } from "@/components/web/secciones/hero-con-foto";

export function HeroArcade() {
  return (
    <HeroConFoto
      imagen={hero}
      alt="Máquinas recreativas arcade restauradas en el taller de Alpha Electrónica"
      etiqueta="Restauración y Arcade"
      titulo="Restauramos el pasado. Construimos tu próxima arcade."
      descripcion="Devolvemos la vida a recreativas originales y fabricamos máquinas a medida con la calidad y el cuidado de un verdadero taller."
      acciones={
        <Link
          href="/contacto"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-primary px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-brand-primary-hover"
        >
          <Gamepad2 className="h-5 w-5" />
          Cuéntanos tu proyecto
        </Link>
      }
    />
  );
}
