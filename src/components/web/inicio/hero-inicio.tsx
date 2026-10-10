import Link from "next/link";
import { ChevronRight, MapPin, ShieldCheck } from "lucide-react";
import hero from "@/assets/images/inicio/hero.webp";
import { HeroConFoto } from "@/components/web/secciones/hero-con-foto";

export function HeroInicio() {
  return (
    <HeroConFoto
      imagen={hero}
      alt="Estación de reparación electrónica con placa, microscopio y equipo de soldadura"
      // En móvil se desplaza la foto a la derecha para no perder los aparatos.
      claseImagen="object-cover object-[75%_center] md:object-center"
      etiqueta="+20 años de experiencia"
      titulo="Especialistas en reparación electrónica avanzada"
      descripcion="Reballing, microsoldadura y reparación a nivel de placa para ordenadores, móviles, consolas y equipos electrónicos."
      acciones={
        <>
          <Link
            href="/contacto"
            className="inline-flex items-center justify-center rounded-md bg-brand-primary px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-brand-primary-hover"
          >
            Solicitar presupuesto
          </Link>
          <Link
            href="/servicios"
            className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-500 px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-white/10"
          >
            Ver servicios
            <ChevronRight className="h-5 w-5" />
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-brand-primary" />
          <span className="text-base text-slate-300">+20 años de experiencia</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-6 w-6 text-brand-primary" />
          <span className="text-base text-slate-300">Taller físico en Santa Cruz de Tenerife</span>
        </div>
      </div>
    </HeroConFoto>
  );
}
