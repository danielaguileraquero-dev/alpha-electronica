// Registro centralizado de errores del servidor. Escribe una línea JSON por
// error en los logs y, si Sentry está activado (NEXT_PUBLIC_SENTRY_DSN), lo
// envía también allí con su origen y contexto.
//
// Uso: antes de devolver un mensaje genérico ("No se pudo guardar…"), se
// registra el error real con su contexto.
//   registrarError("ordenes.guardarLineas", error, { presupuestoId });

import * as Sentry from "@sentry/nextjs";

export type ContextoError = Record<string, unknown>;

type ErrorNormalizado = {
  mensaje: string;
  codigo?: string;
  detalles?: string;
  pista?: string;
  stack?: string;
};

function aJsonSeguro(valor: unknown) {
  try {
    return JSON.stringify(valor);
  } catch {
    return "[no serializable]";
  }
}

// Los errores de Supabase (PostgrestError, AuthError) son objetos con
// message/code/details/hint que no siempre heredan de Error.
export function normalizarError(error: unknown): ErrorNormalizado {
  if (error instanceof Error) {
    const conCodigo = error as Error & { code?: unknown };
    return {
      mensaje: error.message,
      codigo: typeof conCodigo.code === "string" ? conCodigo.code : undefined,
      stack: error.stack,
    };
  }

  if (typeof error === "object" && error !== null) {
    const e = error as Record<string, unknown>;
    const texto = (valor: unknown) => (typeof valor === "string" ? valor : undefined);
    return {
      mensaje: texto(e.message) ?? aJsonSeguro(error),
      codigo: texto(e.code),
      detalles: texto(e.details),
      pista: texto(e.hint),
    };
  }

  return { mensaje: String(error) };
}

export function registrarError(origen: string, error: unknown, contexto: ContextoError = {}) {
  const normalizado = normalizarError(error);
  const entrada = {
    nivel: "error",
    origen,
    fecha: new Date().toISOString(),
    ...normalizado,
    contexto,
  };

  // Los errores de Supabase no son Error: se convierten para que Sentry los
  // agrupe por mensaje y no como "objeto capturado".
  Sentry.captureException(error instanceof Error ? error : new Error(normalizado.mensaje), {
    tags: { origen },
    extra: {
      ...contexto,
      codigo: normalizado.codigo,
      detalles: normalizado.detalles,
      pista: normalizado.pista,
    },
  });

  let linea: string;
  try {
    linea = JSON.stringify(entrada);
  } catch {
    linea = JSON.stringify({ ...entrada, contexto: "[no serializable]" });
  }

  console.error(linea);
}
