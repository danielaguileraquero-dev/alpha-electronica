"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthError, requerirAdmin } from "@/lib/auth/helpers";
import { avisarServicioTecnico } from "@/lib/email/avisos-ordenes";
import { hoyEnCanarias } from "@/lib/formato";
import { esEstadoOrden, type EstadoOrden } from "@/lib/ordenes/estados";
import { registrarError } from "@/lib/registrar-error";
import { mensajeErrorRpc } from "@/lib/supabase/errores";
import { createClient } from "@/lib/supabase/server";
import {
  fechaOpcional,
  importeOpcional,
  textoObligatorio,
  textoOpcional,
  validarFormulario,
} from "@/lib/validacion";

function mensajeAuth(e: unknown) {
  return e instanceof AuthError ? e.message : "No autorizado.";
}

function revalidarOrden(ordenId: string) {
  revalidatePath(`/admin/ordenes/${ordenId}`);
  revalidatePath("/admin/ordenes");
}

// --- Datos del aparato -----------------------------------------------------

const esquemaAparato = z.object({
  descripcion: textoObligatorio("La descripción es obligatoria."),
  num_serie: textoOpcional,
  averia: textoOpcional,
  reparacion: textoOpcional,
  fecha_entrada: fechaOpcional("La fecha de entrada no es válida."),
  fecha_salida: fechaOpcional("La fecha de salida no es válida."),
  monto_final: importeOpcional("El importe no es un número válido."),
});

// Lo que escribió el usuario, para devolvérselo si hay un error: React
// reinicia el formulario después de cada envío.
export type ValoresAparato = {
  descripcion: string;
  num_serie: string;
  averia: string;
  reparacion: string;
  fecha_entrada: string;
  fecha_salida: string;
  monto_final: string;
};

function leerValoresAparato(formData: FormData): ValoresAparato {
  const texto = (campo: string) => String(formData.get(campo) ?? "");
  return {
    descripcion: texto("descripcion"),
    num_serie: texto("num_serie"),
    averia: texto("averia"),
    reparacion: texto("reparacion"),
    fecha_entrada: texto("fecha_entrada"),
    fecha_salida: texto("fecha_salida"),
    monto_final: texto("monto_final"),
  };
}

export type EstadoAparato = {
  error: string | null;
  errores: Record<string, string>;
  valores?: ValoresAparato;
  guardadoEn: number | null;
};

export async function actualizarOrden(
  ordenId: string,
  _prevState: EstadoAparato,
  formData: FormData,
): Promise<EstadoAparato> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), errores: {}, guardadoEn: null };
  }

  const valores = leerValoresAparato(formData);
  const validacion = validarFormulario(esquemaAparato, formData);
  if (!validacion.ok) {
    return { error: validacion.error, errores: validacion.errores, valores, guardadoEn: null };
  }
  const datos = validacion.datos;

  const supabase = await createClient();

  // La fecha de entrada es obligatoria salvo en las pocas órdenes del
  // histórico que llegaron sin ella: esas pueden seguir sin fecha.
  if (!datos.fecha_entrada) {
    const { data: actual, error: errorConsulta } = await supabase
      .from("ordenes")
      .select("fecha_entrada")
      .eq("id", ordenId)
      .single();

    if (errorConsulta) {
      registrarError("ordenes.actualizar.consulta", errorConsulta, { ordenId });
      return {
        error: "No se pudo comprobar la orden. Inténtalo de nuevo.",
        errores: {},
        valores,
        guardadoEn: null,
      };
    }

    if (actual?.fecha_entrada) {
      const mensaje = "La fecha de entrada es obligatoria.";
      return { error: mensaje, errores: { fecha_entrada: mensaje }, valores, guardadoEn: null };
    }
  }

  const { error } = await supabase.from("ordenes").update(datos).eq("id", ordenId);

  if (error) {
    registrarError("ordenes.actualizar", error, { ordenId });
    return { error: "No se pudo guardar la orden.", errores: {}, valores, guardadoEn: null };
  }

  revalidarOrden(ordenId);
  return { error: null, errores: {}, guardadoEn: Date.now() };
}

// --- Cambio de estado ------------------------------------------------------
// El historial (orden_eventos) lo escribe solo el trigger de la base de
// datos: aquí nunca se inserta en esa tabla a mano.

export type EstadoCambioEstado = {
  error: string | null;
  avisos: string[];
  // Estado que se intentó aplicar, para mantenerlo seleccionado si falla.
  enviado: EstadoOrden | null;
  respondidoEn: number | null;
};

export async function cambiarEstado(
  ordenId: string,
  _prevState: EstadoCambioEstado,
  formData: FormData,
): Promise<EstadoCambioEstado> {
  const respondidoEn = Date.now();

  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), avisos: [], enviado: null, respondidoEn };
  }

  const valor = String(formData.get("estado") ?? "");
  if (!esEstadoOrden(valor)) {
    return { error: "Selecciona un estado válido.", avisos: [], enviado: null, respondidoEn };
  }
  const nuevoEstado = valor;

  const supabase = await createClient();
  const { data: actual, error: errorConsulta } = await supabase
    .from("ordenes")
    .select("estado, fecha_salida, monto_final")
    .eq("id", ordenId)
    .single();

  if (errorConsulta) {
    registrarError("ordenes.cambiarEstado.consulta", errorConsulta, { ordenId });
    return {
      error: "No se pudo comprobar la orden. Inténtalo de nuevo.",
      avisos: [],
      enviado: nuevoEstado,
      respondidoEn,
    };
  }

  const avisos: string[] = [];
  const cambios: { estado: EstadoOrden; fecha_salida?: string } = { estado: nuevoEstado };

  if (nuevoEstado === "entregado") {
    if (!actual?.fecha_salida) cambios.fecha_salida = hoyEnCanarias();
    if (actual?.monto_final === null) avisos.push("No has puesto el importe cobrado.");
  }

  if (nuevoEstado === "aceptado" || nuevoEstado === "rechazado") {
    avisos.push("Normalmente este estado lo pone el cliente al responder al presupuesto.");
  }

  const { error } = await supabase.from("ordenes").update(cambios).eq("id", ordenId);

  if (error) {
    registrarError("ordenes.cambiarEstado", error, { ordenId, nuevoEstado });
    return { error: "No se pudo cambiar el estado.", avisos: [], enviado: nuevoEstado, respondidoEn };
  }

  // Al quedar listo para recoger, se avisa por email al servicio técnico.
  if (nuevoEstado === "terminado" && actual?.estado !== "terminado") {
    await avisarServicioTecnico(supabase, ordenId, "terminada");
  }

  revalidarOrden(ordenId);
  return { error: null, avisos, enviado: null, respondidoEn };
}

// --- Precintos -------------------------------------------------------------

const esquemaPrecinto = z.object({
  codigo: textoObligatorio("Escribe un código de precinto."),
});

export type EstadoPrecinto = { error: string | null; codigo?: string };

export async function agregarPrecinto(
  ordenId: string,
  _prevState: EstadoPrecinto,
  formData: FormData,
): Promise<EstadoPrecinto> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const codigo = String(formData.get("codigo") ?? "");
  const validacion = validarFormulario(esquemaPrecinto, formData);
  if (!validacion.ok) {
    return { error: validacion.error, codigo };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("precintos")
    .insert({ orden_id: ordenId, codigo: validacion.datos.codigo });

  if (error) {
    registrarError("ordenes.agregarPrecinto", error, { ordenId });
    return { error: "No se pudo añadir el precinto.", codigo };
  }

  revalidatePath(`/admin/ordenes/${ordenId}`);
  return { error: null };
}

export async function quitarPrecinto(
  precintoId: string,
  ordenId: string,
): Promise<{ error: string | null }> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("precintos")
    .delete()
    .eq("id", precintoId)
    .eq("orden_id", ordenId);

  if (error) {
    registrarError("ordenes.quitarPrecinto", error, { ordenId, precintoId });
    return { error: "No se pudo quitar el precinto." };
  }

  revalidatePath(`/admin/ordenes/${ordenId}`);
  return { error: null };
}

// --- Nota interna ----------------------------------------------------------
// ordenes_notas es una tabla aparte a propósito: el cliente no puede verla
// nunca. El RLS ya lo impide, pero esta acción comprueba el rol como si el
// RLS no existiera.

export type EstadoNotaInterna = {
  error: string | null;
  nota?: string;
  guardadoEn: number | null;
};

export async function guardarNotaInterna(
  ordenId: string,
  _prevState: EstadoNotaInterna,
  formData: FormData,
): Promise<EstadoNotaInterna> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), guardadoEn: null };
  }

  const nota = String(formData.get("nota") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.from("ordenes_notas").upsert({
    orden_id: ordenId,
    nota,
    actualizado_en: new Date().toISOString(),
  });

  if (error) {
    registrarError("ordenes.guardarNotaInterna", error, { ordenId });
    return { error: "No se pudo guardar la nota.", nota, guardadoEn: null };
  }

  revalidatePath(`/admin/ordenes/${ordenId}`);
  return { error: null, guardadoEn: Date.now() };
}

// --- Reabrir orden ---------------------------------------------------------
// Para un aparato que se quedó parado sin entregarse ni destruirse
// (rechazado, sin reparación o devolución). La RPC hace todo en una sola
// transacción: vuelve a "entrada" con fecha de hoy, guarda el motivo en el
// historial y, si el último presupuesto se rechazó, lo copia a una versión
// nueva en borrador. Las reglas de qué se puede reabrir viven en la base de
// datos, no solo en la interfaz.

export async function reabrirOrden(
  ordenId: string,
  motivo: string,
): Promise<{ error: string | null }> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const motivoLimpio = typeof motivo === "string" ? motivo.trim() : "";
  if (!motivoLimpio) {
    return { error: "El motivo es obligatorio." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("reabrir_orden", {
    p_orden_id: ordenId,
    p_motivo: motivoLimpio,
  });

  if (error) {
    return {
      error: mensajeErrorRpc("ordenes.reabrir", error, "No se pudo reabrir la orden.", { ordenId }),
    };
  }

  revalidarOrden(ordenId);
  return { error: null };
}
