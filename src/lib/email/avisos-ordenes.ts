import "server-only";
import { after } from "next/server";
import { registrarError } from "@/lib/registrar-error";
import type { createClient } from "@/lib/supabase/server";
import { enviarEmail } from "./enviar";
import { emailOrdenTerminada, emailPresupuestoEnviado } from "./plantillas";

type ClienteSupabase = Awaited<ReturnType<typeof createClient>>;

const PLANTILLAS = {
  presupuesto: emailPresupuestoEnviado,
  terminada: emailOrdenTerminada,
};

// Avisa por email al servicio técnico de una orden. Los datos se leen ahora,
// con la sesión del admin; el envío se hace después de responder (after), así
// que nunca retrasa ni hace fallar la acción que lo provoca.
export async function avisarServicioTecnico(
  supabase: ClienteSupabase,
  ordenId: string,
  motivo: keyof typeof PLANTILLAS,
) {
  const { data: orden, error } = await supabase
    .from("ordenes")
    .select("numero, ref_cliente, descripcion, talleres(nombre, email)")
    .eq("id", ordenId)
    .single();

  if (error || !orden) {
    registrarError("email.avisarServicioTecnico", error, { ordenId, motivo });
    return;
  }

  const para = orden.talleres?.email;
  if (!para) return;

  const email = PLANTILLAS[motivo]({
    ordenId,
    numero: orden.numero,
    refCliente: orden.ref_cliente,
    descripcion: orden.descripcion,
    nombreTaller: orden.talleres?.nombre ?? "",
  });

  after(async () => {
    await enviarEmail(para, email);
  });
}
