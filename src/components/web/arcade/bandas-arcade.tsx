import Link from "next/link";
import { Gamepad2, Send, Sparkles } from "lucide-react";
import iconoPinball from "@/assets/images/arcade/icono-pinball.webp";
import iconoProyecto from "@/assets/images/arcade/icono-proyecto.webp";
import {
  BandaOscura,
  CLASES_BOTON_BANDA_CLARO,
  CLASES_BOTON_BANDA_MARCA,
} from "@/components/web/secciones/banda-oscura";

export function BandaProyecto() {
  return (
    <BandaOscura
      imagen={iconoProyecto}
      alt="Proyecto de máquina recreativa arcade"
      titulo="Cuéntanos qué tienes en mente."
      texto="Te asesoramos y lo hacemos realidad."
      acciones={
        <>
          <Link href="/contacto" className={CLASES_BOTON_BANDA_CLARO}>
            <Gamepad2 className="h-5 w-5" />
            Tengo una recreativa original
          </Link>
          <Link href="/contacto" className={CLASES_BOTON_BANDA_MARCA}>
            <Sparkles className="h-5 w-5" />
            Quiero una máquina nueva
          </Link>
        </>
      }
    />
  );
}

export function BandaPinball() {
  return (
    <BandaOscura
      imagen={iconoPinball}
      alt="Máquina de pinball"
      titulo="¿Tienes una máquina de pinball?"
      texto="Te ayudamos con revisión, reparación, puesta a punto y restauración para que tu pinball vuelva a jugar como debe."
      acciones={
        <Link href="/contacto" className={CLASES_BOTON_BANDA_MARCA}>
          <Send className="h-5 w-5" />
          Contáctanos
        </Link>
      }
    />
  );
}
