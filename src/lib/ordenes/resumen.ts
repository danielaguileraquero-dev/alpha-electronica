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

// "2026-10-01" → "Octubre de 2026". Se interpreta en UTC para que la zona
// horaria del servidor no lo mueva al mes anterior.
export function nombreMes(mes: string) {
  const [anio, numeroMes] = mes.split("-").map(Number);
  const texto = formatoMes.format(new Date(Date.UTC(anio, numeroMes - 1, 1)));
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
