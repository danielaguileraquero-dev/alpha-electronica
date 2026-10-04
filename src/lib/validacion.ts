import { z } from "zod";
import { parsearImporte } from "./formato";

// Mensajes genéricos de Zod en español; los de cada campo se escriben a mano.
z.config(z.locales.es());

export type ResultadoValidacion<T> =
  | { ok: true; datos: T }
  | { ok: false; error: string; errores: Record<string, string> };

// Devuelve el primer mensaje como error general y, por campo, su primer
// mensaje para mostrarlo junto al input correspondiente.
export function validar<S extends z.ZodType>(
  esquema: S,
  entrada: unknown,
): ResultadoValidacion<z.output<S>> {
  const resultado = esquema.safeParse(entrada);

  if (resultado.success) {
    return { ok: true, datos: resultado.data };
  }

  const errores: Record<string, string> = {};
  for (const issue of resultado.error.issues) {
    const campo = issue.path.map(String).join(".");
    if (!(campo in errores)) errores[campo] = issue.message;
  }

  return {
    ok: false,
    error: resultado.error.issues[0]?.message ?? "Los datos no son válidos.",
    errores,
  };
}

export function validarFormulario<S extends z.ZodType>(esquema: S, formData: FormData) {
  return validar(esquema, Object.fromEntries(formData));
}

// --- Campos habituales de formulario ---------------------------------------
// Un campo que no llega en el FormData se trata como vacío, nunca como un
// error de tipo.

const aTexto = (valor: unknown) => (typeof valor === "string" ? valor.trim() : "");

export function textoObligatorio(mensaje: string) {
  return z.preprocess(aTexto, z.string().min(1, mensaje));
}

export const textoOpcional = z.preprocess(
  (valor) => aTexto(valor) || null,
  z.string().nullable(),
);

export function emailObligatorio(mensajeVacio: string, mensajeInvalido = "El email no es válido.") {
  return z.preprocess(aTexto, z.string().min(1, mensajeVacio).pipe(z.email(mensajeInvalido)));
}

export function fechaObligatoria(mensaje: string) {
  return z.preprocess(aTexto, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, mensaje));
}

export function fechaOpcional(mensaje: string) {
  return z.preprocess(
    (valor) => aTexto(valor) || null,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, mensaje).nullable(),
  );
}

// Admite número o texto con coma decimal ("53,50"). Nunca negativo.
export function importe(mensaje: string) {
  return z.unknown().transform((valor, ctx) => {
    const numero =
      typeof valor === "number"
        ? valor
        : typeof valor === "string"
          ? parsearImporte(valor)
          : NaN;

    if (!Number.isFinite(numero) || numero < 0) {
      ctx.addIssue({ code: "custom", message: mensaje });
      return z.NEVER;
    }
    return numero;
  });
}

export function importeOpcional(mensaje: string) {
  return z.preprocess(
    (valor) => (typeof valor === "string" && !valor.trim() ? null : valor),
    importe(mensaje).nullable(),
  );
}

const PATRON_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function id(mensaje = "Identificador no válido.") {
  return z.string().regex(PATRON_UUID, mensaje);
}
