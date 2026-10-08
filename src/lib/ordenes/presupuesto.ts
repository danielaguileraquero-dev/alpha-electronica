// Lógica pura del presupuesto: tipos de línea, totales del editor y
// conversión de las líneas para guardarlas.
import { parsearImporte } from "@/lib/formato";
import type { Database } from "@/types/database.types";

type LineaBd = Database["public"]["Tables"]["presupuesto_lineas"]["Row"];

// En la base de datos una línea es obligatoria, de un grupo de alternativas
// (el cliente elige una) u opcional (ni lo uno ni lo otro).
export type TipoLinea = "siempre" | "opcional" | "alternativa";

export const TIPOS_LINEA: Record<TipoLinea, string> = {
  siempre: "Siempre incluido",
  opcional: "Opcional",
  alternativa: "Alternativa",
};

export type LineaEditable = {
  clave: string;
  concepto: string;
  importe: string;
  tipo: TipoLinea;
  grupo: string;
};

export function tipoDeLinea(linea: Pick<LineaBd, "obligatoria" | "grupo">): TipoLinea {
  if (linea.obligatoria) return "siempre";
  return linea.grupo ? "alternativa" : "opcional";
}

export function ordenarLineas<T extends { orden_visual: number }>(lineas: readonly T[]): T[] {
  return [...lineas].sort((a, b) => a.orden_visual - b.orden_visual);
}

export function lineaDesdeBd(linea: LineaBd): LineaEditable {
  return {
    clave: linea.id,
    concepto: linea.concepto,
    importe: String(linea.importe).replace(".", ","),
    tipo: tipoDeLinea(linea),
    grupo: linea.grupo ?? "",
  };
}

export function lineaVacia(clave: string): LineaEditable {
  return { clave, concepto: "", importe: "", tipo: "opcional", grupo: "" };
}

// Para los totales del editor, un importe a medio escribir cuenta como 0.
export function importeDeLinea(linea: Pick<LineaEditable, "importe">) {
  const numero = parsearImporte(linea.importe);
  return Number.isFinite(numero) ? numero : 0;
}

export type GrupoAlternativas = {
  nombre: string;
  min: number;
  max: number;
  lineas: LineaEditable[];
};

// Lo que pagaría el cliente: la base (obligatorias) más la opción más
// barata de cada grupo como mínimo; como máximo, la más cara de cada grupo y
// todas las opcionales. Solo cuentan las líneas con concepto.
export function calcularTotales(lineas: readonly LineaEditable[]) {
  const conConcepto = lineas.filter((l) => l.concepto.trim());
  const suma = (ls: readonly LineaEditable[]) => ls.reduce((s, l) => s + importeDeLinea(l), 0);

  const obligatorias = conConcepto.filter((l) => l.tipo === "siempre");
  const opcionales = conConcepto.filter((l) => l.tipo === "opcional");
  const base = suma(obligatorias);
  const totalOpcionales = suma(opcionales);

  const porGrupo = new Map<string, LineaEditable[]>();
  for (const linea of conConcepto) {
    const nombre = linea.grupo.trim();
    if (linea.tipo !== "alternativa" || !nombre) continue;
    porGrupo.set(nombre, [...(porGrupo.get(nombre) ?? []), linea]);
  }

  const grupos: GrupoAlternativas[] = [...porGrupo].map(([nombre, ls]) => {
    const importes = ls.map(importeDeLinea);
    return { nombre, min: Math.min(...importes), max: Math.max(...importes), lineas: ls };
  });

  const minTotal = base + grupos.reduce((s, g) => s + g.min, 0);
  const maxTotal = base + grupos.reduce((s, g) => s + g.max, 0) + totalOpcionales;

  return { obligatorias, opcionales, grupos, base, totalOpcionales, minTotal, maxTotal };
}

export type LineaParaGuardar = {
  concepto: string;
  importe: number;
  tipo: TipoLinea;
  grupo: string | null;
};

// Las filas completamente vacías se descartan; el resto se envía tal cual
// para que el servidor las valide. Un importe vacío cuenta como 0.
export function lineasParaGuardar(lineas: readonly LineaEditable[]): LineaParaGuardar[] {
  return lineas
    .filter((l) => l.concepto.trim() || l.importe.trim())
    .map((l) => ({
      concepto: l.concepto.trim(),
      importe: parsearImporte(l.importe),
      tipo: l.tipo,
      grupo: l.tipo === "alternativa" ? l.grupo.trim() : null,
    }));
}

// Formato que espera la RPC guardar_lineas_presupuesto. Una línea
// obligatoria nunca tiene grupo.
export function aLineasRpc(lineas: readonly LineaParaGuardar[]) {
  return lineas.map((l) => ({
    concepto: l.concepto,
    importe: l.importe,
    obligatoria: l.tipo === "siempre",
    grupo: l.tipo === "alternativa" ? l.grupo : null,
  }));
}

// --- Respuesta del servicio técnico ----------------------------------------

type LineaClasificable = { id: string; importe: number; grupo: string | null; obligatoria: boolean };

// Separa las líneas de un presupuesto enviado tal como se le presentan al
// servicio técnico: incluidas, grupos de alternativas y opcionales.
export function clasificarLineas<T extends LineaClasificable>(lineas: readonly T[]) {
  const obligatorias = lineas.filter((l) => l.obligatoria);
  const opcionales = lineas.filter((l) => !l.obligatoria && !l.grupo);

  const porGrupo = new Map<string, T[]>();
  for (const linea of lineas) {
    if (linea.obligatoria || !linea.grupo) continue;
    porGrupo.set(linea.grupo, [...(porGrupo.get(linea.grupo) ?? []), linea]);
  }
  const grupos = [...porGrupo].map(([nombre, ls]) => ({ nombre, lineas: ls }));

  return { obligatorias, opcionales, grupos };
}

// De cada grupo se preselecciona la opción más barata.
export function seleccionInicialGrupos(
  grupos: readonly { nombre: string; lineas: readonly LineaClasificable[] }[],
): Record<string, string> {
  return Object.fromEntries(
    grupos.map((g) => [g.nombre, [...g.lineas].sort((a, b) => a.importe - b.importe)[0].id]),
  );
}

// Primer grupo que no tiene exactamente una opción elegida, o null si todos
// están bien. Solo se exige al aceptar: al rechazar no se elige nada.
export function grupoSinEleccionUnica(
  lineas: readonly { id: string; grupo: string | null }[],
  idsSeleccionados: readonly string[],
): string | null {
  const elegidos = new Set(idsSeleccionados);
  const grupos = new Set(lineas.map((l) => l.grupo).filter((g): g is string => Boolean(g)));

  for (const grupo of grupos) {
    const elegidasDelGrupo = lineas.filter((l) => l.grupo === grupo && elegidos.has(l.id));
    if (elegidasDelGrupo.length !== 1) return grupo;
  }
  return null;
}
