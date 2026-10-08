"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AuthError, requerirAdmin } from "@/lib/auth/helpers";
import { codificarDuplicados } from "@/lib/ordenes/listado";
import { registrarError } from "@/lib/registrar-error";
import { createClient } from "@/lib/supabase/server";
import {
  fechaObligatoria,
  id,
  textoObligatorio,
  textoOpcional,
  validarFormulario,
} from "@/lib/validacion";

type OrdenDuplicada = { id: string; numero: number };

function mensajeAuth(e: unknown) {
  return e instanceof AuthError ? e.message : "No autorizado.";
}

// --- Aviso de nº de serie repetido -----------------------------------------

const MENSAJE_FALLO_BUSQUEDA_SERIE =
  "No se ha podido comprobar el historial de este número de serie. Compruébalo a mano antes de continuar.";

export type ResultadoBusquedaNumSerie =
  | { ok: true; ordenes: OrdenDuplicada[] }
  | { ok: false; error: string };

// Se usa en el aviso en vivo (al salir del campo) y después de guardar. Es
// un aviso, no un bloqueo: un aparato que vuelve es justo el caso de
// garantía que hay que detectar.
//
// Si la consulta falla, NUNCA se devuelve una lista vacía: eso significaría
// "este nº de serie es nuevo" y dejaría pasar un aparato en garantía sin
// que nadie se entere.
export async function buscarOrdenesPorNumSerie(
  numSerie: string,
  excluirId?: string,
): Promise<ResultadoBusquedaNumSerie> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { ok: false, error: mensajeAuth(e) };
  }

  const valor = typeof numSerie === "string" ? numSerie.trim() : "";
  if (!valor) return { ok: true, ordenes: [] };

  const supabase = await createClient();
  let consulta = supabase
    .from("ordenes")
    .select("id, numero")
    .eq("num_serie", valor)
    .order("fecha_entrada", { ascending: false, nullsFirst: false })
    .limit(5);

  if (typeof excluirId === "string" && excluirId) consulta = consulta.neq("id", excluirId);

  const { data, error } = await consulta;

  if (error) {
    registrarError("ordenes.buscarPorNumSerie", error, { numSerie: valor });
    return { ok: false, error: MENSAJE_FALLO_BUSQUEDA_SERIE };
  }

  return { ok: true, ordenes: data ?? [] };
}

// --- Alta ------------------------------------------------------------------

const esquemaOrden = z.object({
  taller_id: id("Selecciona un servicio técnico."),
  fecha_entrada: fechaObligatoria("Indica la fecha de entrada."),
  ref_cliente: textoOpcional,
  descripcion: textoObligatorio("La descripción es obligatoria."),
  num_serie: textoOpcional,
  averia: textoOpcional,
});

// Lo que escribió el usuario, para devolvérselo si hay un error: React
// reinicia el formulario después de cada envío.
export type ValoresOrden = {
  taller_id: string;
  fecha_entrada: string;
  ref_cliente: string;
  descripcion: string;
  num_serie: string;
  averia: string;
};

function leerValores(formData: FormData): ValoresOrden {
  const texto = (campo: string) => String(formData.get(campo) ?? "");
  return {
    taller_id: texto("taller_id"),
    fecha_entrada: texto("fecha_entrada"),
    ref_cliente: texto("ref_cliente"),
    descripcion: texto("descripcion"),
    num_serie: texto("num_serie"),
    averia: texto("averia"),
  };
}

export type OrdenCreada = {
  numero: number;
  duplicados: OrdenDuplicada[];
  fallaComprobacionSerie: boolean;
};

export type EstadoNuevaOrden = {
  error: string | null;
  errores: Record<string, string>;
  valores?: ValoresOrden;
  // Solo con "Guardar y crear otra": la orden recién creada, para avisar
  // sin salir del formulario.
  creada: OrdenCreada | null;
};

// "Guardar" vuelve al listado con el aviso en la URL. "Guardar y crear
// otra" se queda en el formulario conservando servicio técnico y fecha, que
// suelen repetirse cuando llegan varios aparatos juntos.
export async function crearOrden(
  _prevState: EstadoNuevaOrden,
  formData: FormData,
): Promise<EstadoNuevaOrden> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), errores: {}, creada: null };
  }

  const valores = leerValores(formData);
  const crearOtra = formData.get("modo") === "crear_otra";

  const validacion = validarFormulario(esquemaOrden, formData);
  if (!validacion.ok) {
    return { error: validacion.error, errores: validacion.errores, valores, creada: null };
  }
  const datos = validacion.datos;

  const supabase = await createClient();
  const { data: nueva, error } = await supabase
    .from("ordenes")
    .insert(datos)
    .select("id, numero")
    .single();

  if (error || !nueva) {
    registrarError("ordenes.crear", error, { tallerId: datos.taller_id });
    return { error: "No se pudo guardar la orden.", errores: {}, valores, creada: null };
  }

  let duplicados: OrdenDuplicada[] = [];
  let fallaComprobacionSerie = false;
  if (datos.num_serie) {
    const resultado = await buscarOrdenesPorNumSerie(datos.num_serie, nueva.id);
    if (resultado.ok) {
      duplicados = resultado.ordenes;
    } else {
      fallaComprobacionSerie = true;
    }
  }

  revalidatePath("/admin/ordenes");

  if (crearOtra) {
    return {
      error: null,
      errores: {},
      valores: {
        taller_id: datos.taller_id,
        fecha_entrada: datos.fecha_entrada,
        ref_cliente: "",
        descripcion: "",
        num_serie: "",
        averia: "",
      },
      creada: { numero: nueva.numero, duplicados, fallaComprobacionSerie },
    };
  }

  const params = new URLSearchParams({ creado: String(nueva.numero) });
  if (duplicados.length) params.set("dup", codificarDuplicados(duplicados));
  if (fallaComprobacionSerie) params.set("avisoSerie", "1");
  redirect(`/admin/ordenes?${params.toString()}`);
}
