import { Cpu, Gamepad2, Monitor, Smartphone } from "lucide-react";
import consolas from "@/assets/images/inicio/consolas.webp";
import moviles from "@/assets/images/inicio/moviles.webp";
import ordenadores from "@/assets/images/inicio/ordenadores.webp";
import placas from "@/assets/images/inicio/placas.webp";
import { EncabezadoCentrado } from "@/components/web/secciones/encabezado-seccion";
import { TarjetaConFoto } from "./tarjeta-con-foto";

const SERVICIOS = [
  {
    imagen: ordenadores,
    alt: "Portátil abierto sobre una mesa de trabajo durante una reparación",
    icono: Monitor,
    titulo: "Ordenadores y portátiles",
    texto: "Reparación de equipos, cambio de componentes y optimización.",
    href: "/servicios#ordenadores",
  },
  {
    imagen: moviles,
    alt: "Móvil desmontado junto a herramientas de reparación",
    icono: Smartphone,
    titulo: "Móviles y tablets",
    texto: "Pantallas, baterías, conectores y reparaciones avanzadas.",
    href: "/servicios#moviles",
  },
  {
    imagen: consolas,
    alt: "Consola de videojuegos abierta sobre la mesa de trabajo",
    icono: Gamepad2,
    titulo: "Consolas",
    texto: "PlayStation, Xbox, Nintendo y más.",
    href: "/servicios#consolas",
  },
  {
    imagen: placas,
    alt: "Placa base con componentes electrónicos durante una microsoldadura",
    icono: Cpu,
    titulo: "Reparación avanzada de placas",
    texto: "Reballing, microsoldadura y averías complejas a nivel de placa.",
    href: "/servicios#placa",
  },
];

export function ServiciosPrincipales() {
  return (
    <section className="bg-white pt-6 md:pt-8">
      <EncabezadoCentrado
        etiqueta="Servicios principales"
        titulo="Soluciones para todos tus dispositivos"
      />

      <div className="mx-auto mt-10 grid w-[90%] max-w-[1600px] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICIOS.map(({ icono: Icono, ...servicio }) => (
          <TarjetaConFoto
            key={servicio.titulo}
            {...servicio}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            insignia={
              <div className="absolute -bottom-4 left-5 z-10 flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-md">
                <Icono className="h-6 w-6 text-brand-primary" />
              </div>
            }
          />
        ))}
      </div>
    </section>
  );
}
