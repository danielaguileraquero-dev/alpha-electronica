import * as Sentry from "@sentry/nextjs";
import { OPCIONES_SENTRY } from "@/lib/sentry/config";

// Next ejecuta register() una vez al arrancar el servidor. El proxy también
// se ejecuta en Node, así que no hay configuración aparte para el runtime edge.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    Sentry.init(OPCIONES_SENTRY);
  }
}

// Errores no controlados en Server Components, Server Actions y rutas.
export const onRequestError = Sentry.captureRequestError;
