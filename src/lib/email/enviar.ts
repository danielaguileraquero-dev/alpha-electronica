import "server-only";
import { registrarError } from "@/lib/registrar-error";
import type { Email } from "./plantillas";

export type ResultadoEnvio = "enviado" | "desactivado" | "error";

// Envía un email con la API de Resend (sin dependencias: una petición HTTP).
// Los avisos son opcionales: sin RESEND_API_KEY y EMAIL_REMITENTE no se envía
// nada y se deja constancia en los logs. Resend exige un dominio verificado,
// así que se activan cuando el dominio esté en marcha.
export async function enviarEmail(para: string, { asunto, texto }: Email): Promise<ResultadoEnvio> {
  const clave = process.env.RESEND_API_KEY;
  const remitente = process.env.EMAIL_REMITENTE;

  if (!clave || !remitente) {
    console.info(
      JSON.stringify({ nivel: "info", origen: "email", mensaje: "Avisos por email desactivados", asunto }),
    );
    return "desactivado";
  }

  try {
    const respuesta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: remitente, to: [para], subject: asunto, text: texto }),
    });

    if (!respuesta.ok) {
      registrarError("email.enviar", { message: await respuesta.text(), code: String(respuesta.status) }, { asunto });
      return "error";
    }
    return "enviado";
  } catch (error) {
    registrarError("email.enviar", error, { asunto });
    return "error";
  }
}
