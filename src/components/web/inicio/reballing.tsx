import Image from "next/image";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import reballing from "@/assets/images/inicio/reballing.webp";
import { EtiquetaSeccion, TituloSeccion } from "@/components/web/secciones/encabezado-seccion";

const PUNTOS = [
  "Diagnóstico de placa y análisis de averías",
  "Microsoldadura y reparación de pistas",
  "Reballing profesional de chips BGA",
  "Averías complejas y componentes críticos",
];

export function Reballing() {
  return (
    <section className="mt-8 bg-white md:mt-10">
      <div className="mx-auto w-[90%] max-w-[1600px]">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative h-64 w-full md:h-auto">
            <Image
              src={reballing}
              alt="Reparación a nivel de placa con reballing de un chip"
              fill
              className="rounded-t-xl object-cover md:rounded-t-none md:rounded-l-xl"
              sizes="(min-width: 768px) 50vw, 100vw"
            />
          </div>

          <div className="flex flex-col justify-center gap-6 rounded-b-xl bg-neutral-100 p-8 md:rounded-b-none md:rounded-r-xl md:p-12">
            <div className="flex flex-col gap-4">
              <EtiquetaSeccion>Nivel de placa</EtiquetaSeccion>
              <TituloSeccion>Reparación avanzada y reballing</TituloSeccion>
              <p className="text-neutral-500">
                Contamos con equipamiento profesional y técnicos especializados para resolver
                averías complejas que otros talleres no pueden solucionar.
              </p>
            </div>

            <ul className="flex flex-col gap-3">
              {PUNTOS.map((punto) => (
                <li key={punto} className="flex items-center gap-3">
                  <CircleCheck className="h-5 w-5 shrink-0 text-brand-primary" />
                  <span className="text-neutral-700">{punto}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/contacto"
              className="w-fit rounded-md bg-brand-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-primary-hover"
            >
              Solicitar diagnóstico
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
