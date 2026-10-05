export const MENSAJE_ACCESO_DESACTIVADO =
  "Tu acceso está desactivado. Ponte en contacto con Alpha Electrónica.";

// Motivos por los que el middleware cierra una sesión y manda a iniciar
// sesión de nuevo. Llegan al modal de login como `?error=<clave>`.
export const MENSAJES_ERROR_ACCESO = {
  cuenta:
    "Tu cuenta no está configurada correctamente. Ponte en contacto con Alpha Electrónica.",
  inactivo: MENSAJE_ACCESO_DESACTIVADO,
} as const;

export type ErrorAcceso = keyof typeof MENSAJES_ERROR_ACCESO;
