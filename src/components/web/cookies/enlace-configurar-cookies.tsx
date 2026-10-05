"use client";

import { useConsentimientoCookies } from "./consentimiento-context";

// Componente cliente aparte porque el footer es de servidor y este botón
// necesita el contexto de consentimiento.
export function EnlaceConfigurarCookies() {
  const { reabrirBanner } = useConsentimientoCookies();

  return (
    <button
      type="button"
      onClick={reabrirBanner}
      className="text-xs text-neutral-500 transition-colors hover:text-white hover:underline"
    >
      Configurar cookies
    </button>
  );
}
