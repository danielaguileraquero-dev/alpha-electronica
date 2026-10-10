import Link from "next/link";
import { Users } from "lucide-react";
import iconoEstadoReparacion from "@/assets/images/inicio/icono-estado-reparacion.webp";
import iconoServicioTecnico from "@/assets/images/inicio/icono-servicio-tecnico.webp";
import { BotonAccesoPortal } from "@/components/web/boton-acceso-portal";
import { BandaOscura, CLASES_BOTON_BANDA_MARCA } from "@/components/web/secciones/banda-oscura";
import { ENLACES_CONTACTO } from "@/config/negocio";

const ESPACIADO = "mt-8 py-6 md:mt-10 md:py-8";

export function BandaServicioTecnico() {
  return (
    <BandaOscura
      id="servicios-tecnicos"
      className={ESPACIADO}
      imagen={iconoServicioTecnico}
      alt="Técnico de Alpha Electrónica"
      titulo="¿Eres un servicio técnico?"
      texto="Deriva a nosotros las reparaciones de nivel de placa, reballing y microsoldadura que tus equipos necesitan. Trabajamos como tu laboratorio de apoyo: recibes el trabajo terminado, con garantía y sin complicaciones."
      acciones={
        <Link href="/servicios-tecnicos" className={CLASES_BOTON_BANDA_MARCA}>
          <Users className="h-5 w-5" />
          Servicios para profesionales
        </Link>
      }
    />
  );
}

// Mismo criterio que el botón del navbar: el portal es solo para servicios
// técnicos, y a los particulares se les manda a WhatsApp.
export function BandaAccesoPortal({ rol }: { rol: "admin" | "cliente" | null }) {
  return (
    <BandaOscura
      className={ESPACIADO}
      imagen={iconoEstadoReparacion}
      alt="Acceso al portal de estado de reparaciones"
      etiqueta="Portal privado"
      titulo="Acceso servicios técnicos"
      texto={
        <>
          Consulta el estado de los equipos enviados, revisa presupuestos y accede al historial
          de reparaciones. ¿Eres particular? Pregúntanos por tu reparación por{" "}
          <a
            href={ENLACES_CONTACTO.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-white underline underline-offset-2 hover:text-neutral-200"
          >
            WhatsApp
          </a>
          .
        </>
      }
      acciones={<BotonAccesoPortal rol={rol} variante="banda" />}
    />
  );
}
