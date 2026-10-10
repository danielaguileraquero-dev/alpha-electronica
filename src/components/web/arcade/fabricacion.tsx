import { Hammer, PencilRuler, Settings } from "lucide-react";
import fabrica1 from "@/assets/images/arcade/fabrica-1.webp";
import fabrica2 from "@/assets/images/arcade/fabrica-2.webp";
import fabrica3 from "@/assets/images/arcade/fabrica-3.webp";
import fabricaPrincipal from "@/assets/images/arcade/fabrica-principal.webp";
import { GaleriaFotos, SeccionArcade } from "./seccion-arcade";

const PUNTOS = [
  {
    icono: PencilRuler,
    titulo: "Diseño exterior",
    texto: "Personaliza los laterales, marquesina y panel de control con el estilo que más te guste.",
  },
  {
    icono: Settings,
    titulo: "Configuración interior",
    texto: "Seleccionamos los componentes adecuados para ofrecerte el mejor rendimiento y fiabilidad.",
  },
  {
    icono: Hammer,
    titulo: "Fabricación artesanal",
    texto: "Construcción cuidada al detalle en nuestro taller de Santa Cruz de Tenerife.",
  },
];

export function Fabricacion() {
  return (
    <SeccionArcade
      etiqueta="Fabricación propia"
      titulo="Fabricación propia y personalización"
      parrafo="Diseñamos y construimos tu recreativa desde cero. Tú eliges el estilo, nosotros nos encargamos de todo el proceso."
      puntos={PUNTOS}
    >
      <GaleriaFotos
        principal={{ imagen: fabricaPrincipal, alt: "Recreativa a medida fabricada en nuestro taller" }}
        secundarias={[
          { imagen: fabrica1, alt: "Detalle del diseño exterior de una recreativa a medida" },
          { imagen: fabrica2, alt: "Configuración interior de componentes de una recreativa" },
          { imagen: fabrica3, alt: "Proceso de fabricación artesanal en el taller" },
        ]}
      />
    </SeccionArcade>
  );
}
