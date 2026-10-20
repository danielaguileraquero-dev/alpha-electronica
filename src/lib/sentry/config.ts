// Configuración común de Sentry para servidor y navegador. Sin
// NEXT_PUBLIC_SENTRY_DSN, Sentry queda desactivado y no envía nada: los errores
// siguen saliendo solo en los logs del servidor.
//
// Solo se recogen errores: sin trazas de rendimiento, sin grabación de
// sesiones y sin datos personales por defecto (IP, cookies).
export const OPCIONES_SENTRY = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
  environment: process.env.NODE_ENV,
  sendDefaultPii: false,
};
