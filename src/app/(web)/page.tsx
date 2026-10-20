import type { Metadata } from "next";
import { ArcadeInicio } from "@/components/web/inicio/arcade-inicio";
import { BandaAccesoPortal, BandaServicioTecnico } from "@/components/web/inicio/bandas-inicio";
import { ContactoInicio } from "@/components/web/inicio/contacto-inicio";
import { DatosEstructurados } from "@/components/web/inicio/datos-estructurados";
import { HeroInicio } from "@/components/web/inicio/hero-inicio";
import { Indicadores } from "@/components/web/inicio/indicadores";
import { Proceso } from "@/components/web/inicio/proceso";
import { Reballing } from "@/components/web/inicio/reballing";
import { ServiciosPrincipales } from "@/components/web/inicio/servicios-principales";
import { obtenerPerfilActual } from "@/lib/auth/helpers";
import { metadataPagina, TITULO_SITIO } from "@/lib/seo";

const description =
  "Especialistas en reballing, microsoldadura y reparación a nivel de placa de ordenadores, móviles y consolas en Santa Cruz de Tenerife. Más de 20 años de experiencia.";

// En la home el título va completo, sin la plantilla " | Alpha Electrónica"
// (si no, la marca saldría dos veces).
export const metadata: Metadata = metadataPagina({
  titulo: TITULO_SITIO,
  descripcion: description,
  absoluto: true,
});

export default async function InicioPage() {
  const perfil = await obtenerPerfilActual();

  return (
    <>
      <DatosEstructurados />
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
