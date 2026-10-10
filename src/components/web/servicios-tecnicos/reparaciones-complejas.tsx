import Image from "next/image";
import { Activity, Cpu, Layers, MonitorSmartphone, ShieldCheck } from "lucide-react";
import microsoldadura from "@/assets/images/servicios-tecnicos/microsoldadura.webp";
import { EtiquetaSeccion, TituloSeccion } from "@/components/web/secciones/encabezado-seccion";
import { ListaConIconos } from "@/components/web/secciones/lista-con-iconos";

const PUNTOS = [
  {
    icono: Cpu,
    titulo: "Reballing y microsoldadura",
    texto: "Reparación de BGA, IC, conectores y componentes SMD complejos.",
  },
  {
    icono: Activity,
    titulo: "Diagnóstico electrónico avanzado",
    texto: "Localización de averías con instrumentación profesional y precisión.",
  },
  {
    icono: MonitorSmartphone,
    titulo: "Equipos: ordenadores, consolas y móviles",
    texto: "Portátiles, sobremesa, consolas, tablets y teléfonos.",
  },
  {
    icono: Layers,
    titulo: "Reparación a nivel de placa",
    texto: "Intervenciones profundas en placa base, corrupciones y fallos críticos.",
  },
];

export function ReparacionesComplejas() {
  return (
    <section className="mt-8 bg-white md:mt-10">
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="relative h-64 w-full overflow-hidden rounded-xl md:aspect-4/3 md:h-auto">
            <Image
              src={microsoldadura}
              alt="Trabajo de microsoldadura sobre una placa electrónica"
              fill
              className="object-cover"
              sizes="(min-width: 768px) 45vw, 100vw"
            />
          </div>

          <div className="flex flex-col gap-6">
            <EtiquetaSeccion>Para servicios técnicos y empresas</EtiquetaSeccion>
            <TituloSeccion>Reparaciones complejas para otros servicios técnicos.</TituloSeccion>
            <p className="text-neutral-600">
              Trabajamos como laboratorio de apoyo para servicios técnicos y empresas. Asumimos los
              casos que requieren herramientas especializadas, experiencia y precisión para
              devolverte la reparación lista y garantizada.
            </p>

            <ListaConIconos elementos={PUNTOS} rejilla />

            <div className="mt-2 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-brand-primary" />
              <p className="text-neutral-600">
                Condiciones profesionales para servicios técnicos y empresas. Colaboración,
                confianza y soporte.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
