import Link from "next/link";
import hero from "@/assets/images/servicios/hero.webp";
import { HeroConFoto } from "@/components/web/secciones/hero-con-foto";

export function HeroServicios() {
  return (
    <HeroConFoto
      imagen={hero}
      alt="Reparación electrónica a nivel de placa con herramientas de precisión"
      etiqueta="Servicios"
      titulo="Reparación especializada para cada tipo de equipo"
      descripcion="Diagnóstico preciso, microsoldadura y soluciones profesionales para devolver la vida a tu tecnología."
      acciones={
        <>
          <Link
            href="/contacto"
            className="inline-flex items-center justify-center rounded-md bg-brand-primary px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-brand-primary-hover"
          >
            Solicitar presupuesto
          </Link>
          <Link
            href="/contacto"
            className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-500 px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-white/10"
          >
            Contactar
          </Link>
        </>
      }
    />
  );
}
