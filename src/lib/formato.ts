// El taller está en Tenerife: fechas y horas siempre en hora canaria,
// independientemente de dónde se ejecute el servidor (suelen trabajar en UTC).
export const ZONA_HORARIA = "Atlantic/Canary";

const formatoFechaISO = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_HORARIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// dd/mm/aaaa y hora en 24 h. Los presets dateStyle/timeStyle darían el año
// con 2 dígitos, distinto del resto de la aplicación.
const formatoFechaHora = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: ZONA_HORARIA,
});

// useGrouping explícito: con el valor por defecto, es-ES no separa los
// millares hasta los 5 dígitos ("1234,50 €" en vez de "1.234,50 €").
const formatoEuros = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  useGrouping: true,
});

// Fecha de hoy en Canarias como "aaaa-mm-dd", el formato de las columnas date.
export function hoyEnCanarias(ahora: Date = new Date()) {
  return formatoFechaISO.format(ahora);
}

export function formatearFecha(fecha: string | null) {
  if (!fecha) return "—";
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
}

export function formatearFechaHora(iso: string | null) {
  if (!iso) return "—";
  return formatoFechaHora.format(new Date(iso));
}

export function formatearEuros(monto: number | null) {
  if (monto === null) return "—";
  return formatoEuros.format(monto);
}

// En España un importe se escribe "53,50". Acepta los dos separadores: si hay
// coma, es la decimal y los puntos son de millares; si no, se interpreta tal
// cual. Mismo resultado que Number(): NaN si no es un número y 0 si está vacío.
export function parsearImporte(valor: string): number {
  const limpio = valor.trim();
  const normalizado = limpio.includes(",")
    ? limpio.replace(/\./g, "").replace(",", ".")
    : limpio;
  return Number(normalizado);
}

export function haceTiempo(iso: string, ahora: Date = new Date()) {
  const minutos = Math.floor((ahora.getTime() - new Date(iso).getTime()) / 60000);

  if (minutos < 1) return "ahora mismo";
  if (minutos < 60) return `hace ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;

  const dias = Math.floor(horas / 24);
  if (dias === 1) return "hace 1 día";
  return `hace ${dias} días`;
}
