"use client";

import { IconoWhatsapp } from "@/components/ui/iconos-marca";
import { ENLACES_CONTACTO } from "@/config/negocio";
import { useConsentimientoCookies } from "./cookies/consentimiento-context";

export function WhatsappFlotante() {
  const { estado, cargado } = useConsentimientoCookies();

  // Mientras se ve el banner de cookies se oculta, para no tapar sus botones
  // en el móvil.
  if (cargado && estado === null) {
    return null;
  }

  return (
    <a
      href={ENLACES_CONTACTO.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed right-5 bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition-transform hover:scale-110 md:right-8 md:bottom-8"
    >
      <IconoWhatsapp className="h-8 w-8 text-white" />
    </a>
  );
}
