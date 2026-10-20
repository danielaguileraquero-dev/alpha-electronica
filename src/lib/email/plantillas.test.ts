import { describe, expect, it } from "vitest";
import { emailOrdenTerminada, emailPresupuestoEnviado, type DatosAviso } from "./plantillas";

const datos: DatosAviso = {
  ordenId: "33333333-3333-3333-3333-333333333333",
  numero: 125,
  refCliente: "RMA-88",
  descripcion: "Portátil HP",
  nombreTaller: "Taller A",
};

describe("emailPresupuestoEnviado", () => {
  it("usa la referencia del servicio técnico y enlaza a la orden en el portal", () => {
    const email = emailPresupuestoEnviado(datos);
    expect(email.asunto).toBe("Presupuesto pendiente de respuesta: RMA-88 (nº 125)");
    expect(email.texto).toContain("Hola, Taller A:");
    expect(email.texto).toContain("/estado-reparacion/33333333-3333-3333-3333-333333333333");
  });

  it("sin referencia, usa solo el nº de orden", () => {
    expect(emailPresupuestoEnviado({ ...datos, refCliente: null }).asunto).toBe(
      "Presupuesto pendiente de respuesta: nº 125",
    );
  });
});

describe("emailOrdenTerminada", () => {
  it("avisa de que el aparato se puede recoger", () => {
    const email = emailOrdenTerminada(datos);
    expect(email.asunto).toBe("Listo para recoger: RMA-88 (nº 125)");
    expect(email.texto).toContain("Portátil HP");
  });
});
