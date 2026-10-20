"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

// La web solo tiene dos tipos de cookies: técnicas (la sesión del portal,
// siempre activas) y de terceros (Google Maps, opcionales). Este contexto
// guarda el consentimiento para las de terceros.
export type EstadoConsentimientoCookies = "aceptado" | "rechazado" | null;

const CLAVE_STORAGE = "cookie-consent";
const EVENTO_CAMBIO = "cookie-consent-cambio";

type ContextoConsentimiento = {
  /** null: todavía no ha decidido. */
  estado: EstadoConsentimientoCookies;
  /** true en cuanto se ha leído localStorage. Hasta entonces el estado es
   *  null en servidor y cliente, así no hay parpadeos ni errores de
   *  hidratación. */
  cargado: boolean;
  aceptar: () => void;
  rechazar: () => void;
  /** Borra la decisión para volver a mostrar el banner. */
  reabrirBanner: () => void;
};

const ConsentimientoCookiesContext = createContext<ContextoConsentimiento | null>(null);

// localStorage se lee como un almacén externo: en el servidor (y durante la
// hidratación) React usa los valores "sin cargar" y justo después los del
// navegador. Cada cambio avisa con un evento para que React vuelva a leer.
function suscribir(alCambiar: () => void) {
  window.addEventListener(EVENTO_CAMBIO, alCambiar);
  return () => window.removeEventListener(EVENTO_CAMBIO, alCambiar);
}

function leerGuardado(): EstadoConsentimientoCookies {
  const guardado = window.localStorage.getItem(CLAVE_STORAGE);
  return guardado === "aceptado" || guardado === "rechazado" ? guardado : null;
}

function guardar(valor: EstadoConsentimientoCookies) {
  if (valor) window.localStorage.setItem(CLAVE_STORAGE, valor);
  else window.localStorage.removeItem(CLAVE_STORAGE);
  window.dispatchEvent(new Event(EVENTO_CAMBIO));
}

export function ConsentimientoCookiesProvider({ children }: { children: ReactNode }) {
  const estado = useSyncExternalStore(suscribir, leerGuardado, () => null);
  const cargado = useSyncExternalStore(
    suscribir,
    () => true,
    () => false,
  );

  const aceptar = useCallback(() => guardar("aceptado"), []);
  const rechazar = useCallback(() => guardar("rechazado"), []);
  const reabrirBanner = useCallback(() => guardar(null), []);

  return (
    <ConsentimientoCookiesContext.Provider
      value={{ estado, cargado, aceptar, rechazar, reabrirBanner }}
    >
      {children}
    </ConsentimientoCookiesContext.Provider>
  );
}

export function useConsentimientoCookies() {
  const contexto = useContext(ConsentimientoCookiesContext);
  if (!contexto) {
    throw new Error(
      "useConsentimientoCookies debe usarse dentro de ConsentimientoCookiesProvider",
    );
  }
  return contexto;
}
