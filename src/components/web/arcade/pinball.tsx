import { CircuitBoard, MonitorSmartphone, Wrench } from "lucide-react";
import pinball1 from "@/assets/images/arcade/pinball-1.webp";
import pinball2 from "@/assets/images/arcade/pinball-2.webp";
import pinballPrincipal from "@/assets/images/arcade/pinball-principal.webp";
import { GaleriaFotos, SeccionArcade } from "./seccion-arcade";

const PUNTOS = [
  {
    icono: Wrench,
    titulo: "Mecánica y estética",
    texto: "Cambio de gomas, bombillas y LED, y reparación de playfield y muebles dañados.",
  },
  {
    icono: CircuitBoard,
    titulo: "Electrónica y placas",
    texto: "Reparación de placas CPU y fuentes de alimentación de toda clase de pinball.",
  },
  {
    icono: MonitorSmartphone,
    titulo: "Pantallas y sistemas",
    texto: "Cambio de pantalla DMD y Pin2DMD a todo color, y actualización de sistemas de ROMs.",
  },
];

export function Pinball() {
  return (
    <SeccionArcade
      etiqueta="Pinball"
      titulo="Devolvemos la vida a tu máquina"
      parrafo="Reparamos y restauramos pinballs mecánicos y electromecánicos de toda clase. Del mueble a la electrónica, dejamos tu máquina lista para volver a jugar."
      puntos={PUNTOS}
    >
      <GaleriaFotos
        principal={{ imagen: pinballPrincipal, alt: "Máquina de pinball restaurada en nuestro taller" }}
        secundarias={[
          { imagen: pinball1, alt: "Reparación de la mecánica y estética de un pinball" },
          { imagen: pinball2, alt: "Reparación de electrónica y placas de un pinball" },
        ]}
      />
    </SeccionArcade>
  );
}
