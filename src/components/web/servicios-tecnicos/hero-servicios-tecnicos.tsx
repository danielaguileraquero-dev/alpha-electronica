import Link from "next/link";
import { ArrowRight } from "lucide-react";
import hero from "@/assets/images/servicios-tecnicos/hero.webp";
import { BotonAccesoPortal } from "@/components/web/boton-acceso-portal";
import { HeroConFoto } from "@/components/web/secciones/hero-con-foto";

// Ejemplo del recorrido de una orden en el portal: todos los pasos hechos
// menos el último.
const PASOS = [
  "Orden de entrada",
  "Presupuesto enviado",
  "En reparación",
  "Listo para recoger",
  "Entregado",
];

function PasosOrden() {
  return (
    <div className="mt-2 flex items-start overflow-x-auto pb-1">
      {PASOS.map((paso, i) => {
        const esUltimo = i === PASOS.length - 1;
        return (
          <div key={paso} className="flex items-start">
            <div className="flex w-14 shrink-0 flex-col items-center gap-2 text-center">
              <span
                className={`h-3 w-3 shrink-0 rounded-full ${
                  esUltimo ? "bg-neutral-600" : "bg-brand-primary"
                }`}
              />
              <span className="text-[10px] text-neutral-400">{paso}</span>
            </div>

            {!esUltimo && (
              <div
                className={`mt-1.5 h-px w-4 shrink-0 ${
                  i < PASOS.length - 2 ? "bg-brand-primary" : "bg-neutral-700"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function HeroServiciosTecnicos({ rol }: { rol: "admin" | "cliente" | null }) {
  return (
    <HeroConFoto
      imagen={hero}
      alt="Panel de gestión de reparaciones de Alpha Electrónica (ejemplo)"
      alto="alto"
      etiqueta="Servicios técnicos"
      titulo="Reparación avanzada para servicios técnicos y empresas"
      subrayado
      descripcion="Gestionamos las reparaciones más complejas para otros servicios técnicos. Reballing y microsoldadura con equipos profesionales y años de experiencia."
      acciones={
        <>
          <Link
            href="/contacto"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-primary px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-brand-primary-hover"
          >
            Contáctanos
            <ArrowRight className="h-4 w-4" />
          </Link>
          <BotonAccesoPortal rol={rol} variante="hero" />
        </>
      }
    >
      <PasosOrden />
    </HeroConFoto>
  );
}
