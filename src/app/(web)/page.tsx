import type { Metadata } from "next";
import { ArcadeInicio } from "@/components/web/inicio/arcade-inicio";
import { BandaAccesoPortal, BandaServicioTecnico } from "@/components/web/inicio/bandas-inicio";
import { ContactoInicio } from "@/components/web/inicio/contacto-inicio";
import { HeroInicio } from "@/components/web/inicio/hero-inicio";
import { Indicadores } from "@/components/web/inicio/indicadores";
import { Proceso } from "@/components/web/inicio/proceso";
import { Reballing } from "@/components/web/inicio/reballing";
import { ServiciosPrincipales } from "@/components/web/inicio/servicios-principales";
import { obtenerPerfilActual } from "@/lib/auth/helpers";

const title = "Alpha Electrónica — Reparación electrónica avanzada en Santa Cruz de Tenerife";
const description =
  "Especialistas en reballing, microsoldadura y reparación a nivel de placa de ordenadores, móviles y consolas en Santa Cruz de Tenerife. Más de 20 años de experiencia.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
};

export default async function InicioPage() {
  const perfil = await obtenerPerfilActual();

  return (
    <>
      <HeroInicio />
      <Indicadores />
      <ServiciosPrincipales />
      <Reballing />
      <BandaServicioTecnico />
      <Proceso />
      <ArcadeInicio />
      <BandaAccesoPortal rol={perfil?.rol ?? null} />
      <ContactoInicio />
    </>
  );
}
