import Image from "next/image";
import { Activity, FileCheck, History, Lock } from "lucide-react";
import panelControl from "@/assets/images/servicios-tecnicos/panel-control.webp";
import { EtiquetaSeccion, TituloSeccion } from "@/components/web/secciones/encabezado-seccion";
import { ListaConIconos } from "@/components/web/secciones/lista-con-iconos";

const PUNTOS = [
  {
    icono: Activity,
    titulo: "Estado en tiempo real",
    texto: "Consulta el estado actualizado de cada dispositivo.",
  },
  {
    icono: FileCheck,
    titulo: "Presupuestos desde el portal",
    texto: "Recibe, revisa y aprueba presupuestos en un clic.",
  },
  {
    icono: History,
    titulo: "Histórico de reparaciones",
    texto: "Accede al historial completo de órdenes y trabajos.",
  },
  {
    icono: Lock,
    titulo: "Acceso privado creado por Alpha",
    texto: "Cada servicio técnico dispone de su propio acceso privado. No es un portal público.",
  },
];

export function PortalRemoto() {
  return (
    <section className="mt-8 bg-neutral-950 py-8 md:mt-10 md:py-10">
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="overflow-hidden rounded-xl">
            <Image
              src={panelControl}
              alt="Panel de control del portal de servicios técnicos de Alpha Electrónica (ejemplo)"
              className="h-auto w-full"
              sizes="(min-width: 768px) 45vw, 100vw"
            />
          </div>

          <div className="flex flex-col gap-6">
            <EtiquetaSeccion>Tu portal privado</EtiquetaSeccion>
            <TituloSeccion oscuro>Sigue cada reparación en remoto.</TituloSeccion>
            <ListaConIconos elementos={PUNTOS} oscuro />
          </div>
        </div>
      </div>
    </section>
  );
}
