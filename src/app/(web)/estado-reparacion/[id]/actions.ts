"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { AuthError, requerirSesion } from "@/lib/auth/helpers";
import { grupoSinEleccionUnica } from "@/lib/ordenes/presupuesto";
import { registrarError } from "@/lib/registrar-error";
import { CODIGO_ERROR_NEGOCIO, mensajeErrorRpc } from "@/lib/supabase/errores";
import { createClient } from "@/lib/supabase/server";
import { id, validar } from "@/lib/validacion";

export type EstadoRespuesta = { error: string | null };

function mensajeAuth(e: unknown) {
  return e instanceof AuthError ? e.message : "No autorizado.";
}

function revalidarPortal(ordenId: string) {
  revalidatePath(`/estado-reparacion/${ordenId}`);
  revalidatePath("/estado-reparacion");
}

// Los mensajes de las RPC están pensados para el panel; al servicio técnico
// se le enseña una versión más clara de los habituales.
function traducirErrorRpc(
  origen: string,
  error: { code?: string | null; message?: string | null },
  traducciones: { contiene: string; mensaje: string }[],
  mensajeGenerico: string,
  contexto: Record<string, unknown>,
) {
  if (error.code === CODIGO_ERROR_NEGOCIO) {
    const texto = error.message ?? "";
    const traduccion = traducciones.find((t) => texto.includes(t.contiene));
    if (traduccion) return traduccion.mensaje;
  }
  return mensajeErrorRpc(origen, error, mensajeGenerico, contexto);
}

const esquemaSeleccion = z.array(id("Selección no válida."), "Selección no válida.");

// La RPC responder_presupuesto es la única vía para aceptar o rechazar:
// nunca se actualizan presupuestos ni líneas directamente desde aquí. Antes
// de llamarla se comprueba lo habitual para dar un mensaje claro en vez de
// una excepción de Postgres.
export async function responderPresupuesto(
  presupuestoId: string,
  ordenId: string,
  aceptado: boolean,
  idsSeleccionados: string[],
): Promise<EstadoRespuesta> {
  let perfil;
  try {
    perfil = await requerirSesion();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const seleccion = validar(esquemaSeleccion, idsSeleccionados);
  if (!seleccion.ok) {
    return { error: seleccion.error };
  }

  const supabase = await createClient();

  const { data: presupuesto, error: errorConsulta } = await supabase
    .from("presupuestos")
    .select("id, estado, orden_id, ordenes(taller_id)")
    .eq("id", presupuestoId)
    .maybeSingle();

  if (errorConsulta) {
    registrarError("portal.responderPresupuesto.consulta", errorConsulta, { presupuestoId });
    return { error: "No se pudo comprobar el presupuesto. Inténtalo de nuevo." };
  }
  if (!presupuesto) {
    return { error: "No se encontró el presupuesto." };
  }
  if (presupuesto.orden_id !== ordenId) {
    return { error: "El presupuesto no corresponde a esta orden." };
  }
  if (presupuesto.ordenes?.taller_id !== perfil.taller_id) {
    return { error: "No tienes permiso para responder a este presupuesto." };
  }
  if (presupuesto.estado !== "pendiente") {
    return { error: "Este presupuesto ya ha sido respondido." };
  }

  // Al aceptar, una opción por grupo de alternativas. La RPC lo vuelve a
  // comprobar; aquí es para poder decir qué grupo falta.
  if (aceptado) {
    const { data: lineas, error: errorLineas } = await supabase
      .from("presupuesto_lineas")
      .select("id, grupo")
      .eq("presupuesto_id", presupuestoId);

    if (errorLineas) {
      registrarError("portal.responderPresupuesto.lineas", errorLineas, { presupuestoId });
      return { error: "No se pudo comprobar el presupuesto. Inténtalo de nuevo." };
    }

    const grupo = grupoSinEleccionUnica(lineas ?? [], seleccion.datos);
    if (grupo) {
      return { error: `Tienes que elegir exactamente una opción del grupo "${grupo}".` };
    }
  }

  const { error } = await supabase.rpc("responder_presupuesto", {
    p_presupuesto_id: presupuestoId,
    p_aceptado: aceptado,
    p_lineas: aceptado ? seleccion.datos : [],
  });

  if (error) {
    return {
      error: traducirErrorRpc(
        "portal.responderPresupuesto",
        error,
        [
          { contiene: "no encontrado", mensaje: "No se encontró el presupuesto." },
          { contiene: "pendiente", mensaje: "Este presupuesto ya ha sido respondido." },
          { contiene: "autorizado", mensaje: "No tienes permiso para responder a este presupuesto." },
        ],
        "No se pudo registrar la respuesta.",
        { presupuestoId },
      ),
    };
  }

  revalidarPortal(ordenId);
  return { error: null };
}

// La RPC decidir_destino es la única vía para decidir qué pasa con un
// aparato tras rechazar el presupuesto: recogerlo (devolución) o llevarlo al
// punto limpio.
export async function decidirDestino(ordenId: string, recoge: boolean): Promise<EstadoRespuesta> {
  let perfil;
  try {
    perfil = await requerirSesion();
  } catch (e) {
    return { error: mensajeAuth(e) };
  }

  const supabase = await createClient();

  const { data: orden, error: errorConsulta } = await supabase
    .from("ordenes")
    .select("estado, taller_id")
    .eq("id", ordenId)
    .maybeSingle();

  if (errorConsulta) {
    registrarError("portal.decidirDestino.consulta", errorConsulta, { ordenId });
    return { error: "No se pudo comprobar la orden. Inténtalo de nuevo." };
  }
  if (!orden) {
    return { error: "No se encontró la orden." };
  }
  if (orden.taller_id !== perfil.taller_id) {
    return { error: "No tienes permiso para modificar esta orden." };
  }
  if (orden.estado !== "rechazado") {
    return { error: "Esta orden ya no está pendiente de decidir destino." };
  }

  const { error } = await supabase.rpc("decidir_destino", {
    p_orden_id: ordenId,
    p_recoge: recoge === true,
  });

  if (error) {
    return {
      error: traducirErrorRpc(
        "portal.decidirDestino",
        error,
        [
          { contiene: "no encontrada", mensaje: "No se encontró la orden." },
          { contiene: "pendiente", mensaje: "Esta orden ya no está pendiente de decidir destino." },
          { contiene: "autorizado", mensaje: "No tienes permiso para modificar esta orden." },
        ],
        "No se pudo registrar la decisión.",
        { ordenId },
      ),
    };
  }

  revalidarPortal(ordenId);
  return { error: null };
}
