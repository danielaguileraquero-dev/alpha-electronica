"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthError, requerirAdmin } from "@/lib/auth/helpers";
import { avisarServicioTecnico } from "@/lib/email/avisos-ordenes";
import { aLineasRpc, type LineaParaGuardar } from "@/lib/ordenes/presupuesto";
import { registrarError } from "@/lib/registrar-error";
import { mensajeErrorRpc } from "@/lib/supabase/errores";
import { createClient } from "@/lib/supabase/server";
import { importe, textoObligatorio, textoOpcional, validar } from "@/lib/validacion";

export type EstadoAccionPresupuesto = { error: string | null };

function mensajeAuth(e: unknown) {
  return e instanceof AuthError ? e.message : "No autorizado.";
}

function revalidarOrden(ordenId: string) {
  revalidatePath(`/admin/ordenes/${ordenId}`);
  revalidatePath("/admin/ordenes");
}

// Solo puede haber un presupuesto en borrador o pendiente a la vez por orden
// (regla de negocio, no solo de la interfaz): si ya hay uno en curso no se
// crea otro, aunque se llame a la acción directamente.
export async function crearPresupuesto(ordenId: string): Promise<EstadoAccionPresupuesto> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const supabase = await createClient();

  const { data: existentes, error: errorConsulta } = await supabase
    .from("presupuestos")
    .select("version, estado")
    .eq("orden_id", ordenId)
    .order("version", { ascending: false });

  if (errorConsulta) {
    registrarError("presupuestos.crear.consulta", errorConsulta, { ordenId });
    return { error: "No se pudo comprobar el presupuesto. Inténtalo de nuevo." };
  }

  const lista = existentes ?? [];
  if (lista.some((p) => p.estado === "borrador" || p.estado === "pendiente")) {
    return { error: "Ya hay un presupuesto en curso para esta orden." };
  }

  const { error } = await supabase.from("presupuestos").insert({
    orden_id: ordenId,
    version: (lista[0]?.version ?? 0) + 1,
    estado: "borrador",
  });

  if (error) {
    registrarError("presupuestos.crear", error, { ordenId });
    return { error: "No se pudo crear el presupuesto." };
  }

  revalidatePath(`/admin/ordenes/${ordenId}`);
  return { error: null };
}

// Las líneas llegan del editor, pero se validan como si pudieran llegar de
// cualquier sitio: una Server Action se puede llamar sin pasar por la
// interfaz.
const esquemaLineas = z.array(
  z
    .object({
      concepto: textoObligatorio("Todas las líneas necesitan un concepto."),
      importe: importe("El importe tiene que ser un número igual o mayor que 0."),
      tipo: z.enum(["siempre", "opcional", "alternativa"], "Tipo de línea no válido."),
      grupo: textoOpcional,
    })
    .refine((l) => l.tipo !== "alternativa" || Boolean(l.grupo), {
      message: "Falta el nombre del grupo en una línea de tipo alternativa.",
    }),
  "Las líneas no son válidas.",
);

export type EstadoGuardarLineas = { error: string | null; guardadoEn: number | null };

// Reemplaza todas las líneas del presupuesto por las recibidas, en el orden
// en que aparecen en pantalla. La RPC lo hace en una sola transacción: si
// algo falla, las líneas anteriores siguen intactas.
export async function guardarLineas(
  presupuestoId: string,
  ordenId: string,
  lineas: LineaParaGuardar[],
): Promise<EstadoGuardarLineas> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e), guardadoEn: null };
  }

  const validacion = validar(esquemaLineas, lineas);
  if (!validacion.ok) {
    return { error: validacion.error, guardadoEn: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("guardar_lineas_presupuesto", {
    p_presupuesto_id: presupuestoId,
    p_lineas: aLineasRpc(validacion.datos),
  });

  if (error) {
    return {
      error: mensajeErrorRpc("presupuestos.guardarLineas", error, "No se pudieron guardar las líneas.", {
        presupuestoId,
      }),
      guardadoEn: null,
    };
  }

  revalidatePath(`/admin/ordenes/${ordenId}`);
  return { error: null, guardadoEn: Date.now() };
}

// El presupuesto pasa a pendiente y la orden a "presupuestado", en la misma
// transacción. Después se avisa por email al servicio técnico.
export async function enviarPresupuesto(
  presupuestoId: string,
  ordenId: string,
): Promise<EstadoAccionPresupuesto> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("enviar_presupuesto", { p_presupuesto_id: presupuestoId });

  if (error) {
    return {
      error: mensajeErrorRpc("presupuestos.enviar", error, "No se pudo enviar el presupuesto.", {
        presupuestoId,
      }),
    };
  }

  await avisarServicioTecnico(supabase, ordenId, "presupuesto");

  revalidarOrden(ordenId);
  return { error: null };
}

// Vuelve a borrador y la orden a "entrada", en la misma transacción.
export async function retirarPresupuesto(
  presupuestoId: string,
  ordenId: string,
): Promise<EstadoAccionPresupuesto> {
  try {
    await requerirAdmin();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("retirar_presupuesto", { p_presupuesto_id: presupuestoId });

  if (error) {
    return {
      error: mensajeErrorRpc("presupuestos.retirar", error, "No se pudo retirar el presupuesto.", {
        presupuestoId,
      }),
    };
  }

  revalidarOrden(ordenId);
  return { error: null };
}
