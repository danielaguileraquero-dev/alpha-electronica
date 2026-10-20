// Lógica pura del resumen mensual del panel.

export type FilaResumen = {
  /** Primer día del mes, "aaaa-mm-01". */
  mes: string;
  entradas: number;
  entregadas: number;
  cobrado: number;
};

const formatoMes = new Intl.DateTimeFormat("es-ES", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const formatoMesCorto = new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" });

function fechaDeMes(mes: string) {
  const [anio, numeroMes] = mes.split("-").map(Number);
  return new Date(Date.UTC(anio, numeroMes - 1, 1));
}

// "2026-10-01" → "oct". Para las etiquetas del gráfico.
export function mesCorto(mes: string) {
  return formatoMesCorto.format(fechaDeMes(mes)).replace(".", "");
}

// "2026-10-01" → "Octubre de 2026". Se interpreta en UTC para que la zona
// horaria del servidor no lo mueva al mes anterior.
export function nombreMes(mes: string) {
  const texto = formatoMes.format(fechaDeMes(mes));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Totales del periodo. El importe se redondea a céntimos para evitar los
// decimales sueltos de sumar números con coma flotante.
export function totalesResumen(filas: readonly FilaResumen[]) {
  const totales = filas.reduce(
    (t, f) => ({
      entradas: t.entradas + f.entradas,
      entregadas: t.entregadas + f.entregadas,
      cobrado: t.cobrado + f.cobrado,
    }),
    { entradas: 0, entregadas: 0, cobrado: 0 },
  );
  return { ...totales, cobrado: Math.round(totales.cobrado * 100) / 100 };
}

const formatoSoloMes = new Intl.DateTimeFormat("es-ES", { month: "long", timeZone: "UTC" });

// Comparación con el mes anterior para las tarjetas del resumen:
// "+3 respecto a septiembre", "−120,00 € respecto a septiembre", "Igual que septiembre".
export function compararConMes(
  actual: number,
  anterior: number,
  mesAnterior: string,
  formato: (n: number) => string,
) {
  const nombre = formatoSoloMes.format(fechaDeMes(mesAnterior));
  const diferencia = Math.round((actual - anterior) * 100) / 100;
  if (diferencia === 0) return `Igual que ${nombre}`;
  return `${diferencia > 0 ? "+" : "−"}${formato(Math.abs(diferencia))} respecto a ${nombre}`;
}
