import type { Metadata } from "next";
import { CtaFinal } from "@/components/web/servicios-tecnicos/cta-final";
import { HeroServiciosTecnicos } from "@/components/web/servicios-tecnicos/hero-servicios-tecnicos";
import { PortalRemoto } from "@/components/web/servicios-tecnicos/portal-remoto";
import { ReparacionesComplejas } from "@/components/web/servicios-tecnicos/reparaciones-complejas";
import { obtenerPerfilActual } from "@/lib/auth/helpers";

const title = "Servicios técnicos y empresas";
const description =
  "Laboratorio de reparación a nivel de placa para otros servicios técnicos y empresas: reballing, microsoldadura y diagnóstico avanzado con garantía.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
};

export default async function ServiciosTecnicosPage() {
  const perfil = await obtenerPerfilActual();
  const rol = perfil?.rol ?? null;

  return (
    <>
      <HeroServiciosTecnicos rol={rol} />
      <ReparacionesComplejas />
      <PortalRemoto />
      <CtaFinal rol={rol} />
    </>
  );
}
