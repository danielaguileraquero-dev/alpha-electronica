"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// La web solo tiene dos tipos de cookies: técnicas (la sesión del portal,
// siempre activas) y de terceros (Google Maps, opcionales). Este contexto
// guarda el consentimiento para las de terceros.
export type EstadoConsentimientoCookies = "aceptado" | "rechazado" | null;

const CLAVE_STORAGE = "cookie-consent";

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

export function ConsentimientoCookiesProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoConsentimientoCookies>(null);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    const guardado = window.localStorage.getItem(CLAVE_STORAGE);
    if (guardado === "aceptado" || guardado === "rechazado") {
      setEstado(guardado);
    }
    setCargado(true);
  }, []);

  const aceptar = useCallback(() => {
    setEstado("aceptado");
    window.localStorage.setItem(CLAVE_STORAGE, "aceptado");
  }, []);

  const rechazar = useCallback(() => {
    setEstado("rechazado");
    window.localStorage.setItem(CLAVE_STORAGE, "rechazado");
  }, []);

  const reabrirBanner = useCallback(() => {
    setEstado(null);
    window.localStorage.removeItem(CLAVE_STORAGE);
  }, []);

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
