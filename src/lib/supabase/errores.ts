import { registrarError, type ContextoError } from "@/lib/registrar-error";

// Las funciones de la base de datos (RPC) avisan de los errores de negocio
// con RAISE EXCEPTION y un mensaje en español pensado para quien usa el
// panel ("Este presupuesto ya no se puede editar"). Llegan con el código
// P0001. Cualquier otro error es técnico y no se enseña tal cual.
export const CODIGO_ERROR_NEGOCIO = "P0001";

type ErrorRpc = { code?: string | null; message?: string | null };

export function mensajeErrorNegocio(error: ErrorRpc | null | undefined): string | null {
  if (error?.code !== CODIGO_ERROR_NEGOCIO) return null;
  const mensaje = error.message?.trim();
  return mensaje || null;
}

// Mensaje que se enseña al usuario tras un error de una RPC: el de la base
// de datos si es de negocio; si no, se registra el error real y se devuelve
// el genérico.
export function mensajeErrorRpc(
  origen: string,
  error: ErrorRpc,
  mensajeGenerico: string,
  contexto: ContextoError = {},
) {
  const deNegocio = mensajeErrorNegocio(error);
  if (deNegocio) return deNegocio;

  registrarError(origen, error, contexto);
  return mensajeGenerico;
}
