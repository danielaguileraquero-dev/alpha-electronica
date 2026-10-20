import type { Metadata } from "next";
import { HeroContacto } from "@/components/web/contacto/hero-contacto";
import { MapaDatos } from "@/components/web/contacto/mapa-datos";
import { metadataPagina } from "@/lib/seo";

const title = "Contacto";
const description =
  "Contacta con Alpha Electrónica en Santa Cruz de Tenerife. Taller de reparación electrónica: teléfono, email, horario y ubicación.";

export const metadata: Metadata = metadataPagina({ titulo: title, descripcion: description });

export default function ContactoPage() {
  return (
    <>
      <HeroContacto />
      <MapaDatos />
    </>
  );
}
