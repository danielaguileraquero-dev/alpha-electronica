import aMedida from "@/assets/images/inicio/arcade-a-medida.webp";
import recreativas from "@/assets/images/inicio/arcade-recreativas.webp";
import restauracion from "@/assets/images/inicio/arcade-restauracion.webp";
import { EncabezadoCentrado } from "@/components/web/secciones/encabezado-seccion";
import { TarjetaConFoto } from "./tarjeta-con-foto";

const PROYECTOS = [
  {
    imagen: recreativas,
    alt: "Máquina recreativa arcade abierta durante una reparación",
    titulo: "Reparación de recreativas",
    texto: "Solucionamos fallos electrónicos, monitores, fuentes y sistemas de control.",
  },
  {
    imagen: restauracion,
    alt: "Máquina arcade clásica restaurada",
    titulo: "Restauración de máquinas clásicas",
    texto: "Recuperamos y optimizamos máquinas originales con atención al detalle.",
  },
  {
    imagen: aMedida,
    alt: "Mueble de recreativa arcade fabricado a medida",
    titulo: "Arcades a medida",
    texto: "Diseñamos y fabricamos recreativas personalizadas a tu gusto.",
  },
];

export function ArcadeInicio() {
  return (
    <section className="mt-8 bg-white md:mt-10">
      <EncabezadoCentrado etiqueta="Restauración y Arcade" titulo="Damos nueva vida a los clásicos" />

      <div className="mx-auto mt-10 grid w-[90%] max-w-[1600px] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {PROYECTOS.map((proyecto) => (
          <TarjetaConFoto
            key={proyecto.titulo}
            {...proyecto}
            href="/arcade"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          />
        ))}
      </div>
    </section>
  );
}
