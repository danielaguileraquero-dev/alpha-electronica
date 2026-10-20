// Textos de los avisos por email al servicio técnico. Solo texto plano: se
// lee bien en cualquier cliente de correo y no hay HTML que mantener.
import { NEGOCIO } from "@/config/negocio";

export type DatosAviso = {
  ordenId: string;
  numero: number;
  refCliente: string | null;
  descripcion: string;
  nombreTaller: string;
};

export type Email = { asunto: string; texto: string };

// El servicio técnico se orienta por su propia referencia, si la tiene.
function referencia({ numero, refCliente }: DatosAviso) {
  return refCliente ? `${refCliente} (nº ${numero})` : `nº ${numero}`;
}

function urlOrden(ordenId: string) {
  return `${NEGOCIO.url}/estado-reparacion/${ordenId}`;
}

function pie() {
  return [
    "",
    "Un saludo,",
    NEGOCIO.nombre,
    `${NEGOCIO.telefono} · ${NEGOCIO.email}`,
    "",
    "Este es un aviso automático; no hace falta responder a este correo.",
  ].join("\n");
}

export function emailPresupuestoEnviado(datos: DatosAviso): Email {
  return {
    asunto: `Presupuesto pendiente de respuesta: ${referencia(datos)}`,
    texto: [
      `Hola, ${datos.nombreTaller}:`,
      "",
      `Tienes un presupuesto esperando respuesta para la orden ${referencia(datos)} (${datos.descripcion}).`,
      "",
      `Puedes revisarlo, elegir las opciones y aceptarlo o rechazarlo aquí: ${urlOrden(datos.ordenId)}`,
      pie(),
    ].join("\n"),
  };
}

export function emailOrdenTerminada(datos: DatosAviso): Email {
  return {
    asunto: `Listo para recoger: ${referencia(datos)}`,
    texto: [
      `Hola, ${datos.nombreTaller}:`,
      "",
      `La reparación de la orden ${referencia(datos)} (${datos.descripcion}) está terminada y el aparato ya se puede recoger.`,
      "",
      `Detalles de la orden: ${urlOrden(datos.ordenId)}`,
      pie(),
    ].join("\n"),
  };
}
