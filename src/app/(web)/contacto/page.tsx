import type { Metadata } from "next";
import { HeroContacto } from "@/components/web/contacto/hero-contacto";
import { MapaDatos } from "@/components/web/contacto/mapa-datos";

const title = "Contacto";
const description =
  "Contacta con Alpha Electrónica en Santa Cruz de Tenerife. Taller de reparación electrónica: teléfono, email, horario y ubicación.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description },
};

export default function ContactoPage() {
  return (
    <>
      <HeroContacto />
      <MapaDatos />
    </>
  );
}
