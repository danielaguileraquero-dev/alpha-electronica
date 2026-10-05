"use client";

import Link from "next/link";
import { useConsentimientoCookies } from "./consentimiento-context";

// Los tres botones tienen el mismo estilo a propósito: la normativa exige que
// "Aceptar" no destaque más que "Rechazar" o "Configurar".
const BOTON =
  "inline-flex items-center justify-center rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-neutral-50";

export function BannerCookies() {
  const { estado, cargado, aceptar, rechazar } = useConsentimientoCookies();

  // Hasta leer localStorage no se sabe si ya decidió: no se muestra nada para
  // que no parpadee a quien ya aceptó o rechazó.
  if (!cargado || estado !== null) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white px-4 py-5 shadow-[0_-4px_24px_rgba(0,0,0,0.1)] md:px-8 md:pr-32">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-neutral-600">
          Usamos cookies propias, técnicas y necesarias para que la web
          funcione, y cookies de terceros (Google Maps) que solo se activan
          si las aceptas. Más información en nuestra{" "}
          <Link
            href="/politica-de-cookies"
            className="text-brand-primary underline underline-offset-2 hover:text-brand-primary-hover"
          >
            Política de Cookies
          </Link>
          .
        </p>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Link href="/politica-de-cookies" className={BOTON}>
            Configurar
          </Link>
          <button type="button" onClick={rechazar} className={BOTON}>
            Rechazar
          </button>
          <button type="button" onClick={aceptar} className={BOTON}>
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}
