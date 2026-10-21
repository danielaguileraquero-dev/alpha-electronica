// Rellena el proyecto de Supabase de PRUEBAS con datos inventados para ver la
// app con contenido (y hacer capturas sin enseñar datos reales).
//
//   npm run demo:datos     carga los datos
//   npm run dev:pruebas    arranca la web contra el proyecto de pruebas (scripts/dev-pruebas.ts)
//
// Usa las claves de .env.test.local y se niega a funcionar contra
// producción (ver e2e/entorno.ts). Cada ejecución borra todas las órdenes del
// proyecto de pruebas y las vuelve a crear. El acceso de servicio técnico de
// .env.test.local queda asociado a "Electro Atlántico"; el test e2e lo vuelve
// a asociar a su propio servicio técnico, así que después de un e2e conviene
// volver a cargar los datos antes de hacer capturas.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../src/types/database.types";
import { hoyEnCanarias } from "../src/lib/formato";
import { cargarEntornoE2E } from "../e2e/entorno";
import preparar from "../e2e/preparar";

type Cliente = SupabaseClient<Database>;
type EstadoOrden = Database["public"]["Enums"]["estado_orden"];
type FilaTaller = Database["public"]["Tables"]["talleres"]["Insert"];

// --- Servicios técnicos ficticios --------------------------------------------

const TALLERES = [
  {
    clave: "atlantico",
    nombre: "Electro Atlántico",
    email: "taller@electroatlantico.example",
    telefono: "922 000 101",
    direccion: "Av. de la Trinidad 12, San Cristóbal de La Laguna",
  },
  {
    clave: "tecnosur",
    nombre: "TecnoSur Reparaciones",
    email: "sat@tecnosur.example",
    telefono: "922 000 202",
    direccion: "C/ Juan XXIII 5, Arona",
  },
  {
    clave: "norte",
    nombre: "ServiTec Norte",
    email: "info@servitecnorte.example",
    telefono: "922 000 303",
    direccion: "C/ Valois 40, Puerto de la Cruz",
  },
  {
    clave: "digital",
    nombre: "Digital Canarias",
    email: "recepcion@digitalcanarias.example",
    telefono: "928 000 404",
    direccion: "C/ Mesa y López 70, Las Palmas de Gran Canaria",
  },
] as const;

type ClaveTaller = (typeof TALLERES)[number]["clave"];

// --- Aparatos de ejemplo ------------------------------------------------------

type Linea = {
  concepto: string;
  importe: number;
  tipo: "obligatoria" | "opcional" | { grupo: string };
  /** Si el servicio técnico la eligió al aceptar. */
  elegida?: boolean;
};

type Aparato = {
  descripcion: string;
  averia: string;
  reparacion: string;
  lineas: Linea[];
};

const APARATOS = {
  ps5: {
    descripcion: "Consola Sony PlayStation 5",
    averia: "Se apaga sola a los pocos minutos de juego y el ventilador hace ruido.",
    reparacion: "Limpieza interna, cambio de metal líquido y ventilador.",
    lineas: [
      { concepto: "Diagnóstico y limpieza interna", importe: 25, tipo: "obligatoria" },
      { concepto: "Pasta térmica estándar", importe: 15, tipo: { grupo: "Disipación" } },
      { concepto: "Metal líquido", importe: 45, tipo: { grupo: "Disipación" }, elegida: true },
      { concepto: "Cambio de ventilador", importe: 35, tipo: "opcional", elegida: true },
    ],
  },
  tv: {
    descripcion: 'Televisor Samsung 55" QLED',
    averia: "Tiene sonido pero no imagen.",
    reparacion: "Sustitución de las tiras LED de retroiluminación.",
    lineas: [
      { concepto: "Sustitución de tiras LED de retroiluminación", importe: 140, tipo: "obligatoria" },
      { concepto: "Revisión de la fuente de alimentación", importe: 30, tipo: "opcional" },
    ],
  },
  iphone: {
    descripcion: "iPhone 13",
    averia: "Pantalla rota tras una caída; el táctil falla en la parte inferior.",
    reparacion: "Cambio de pantalla completa.",
    lineas: [
      { concepto: "Pantalla compatible", importe: 89, tipo: { grupo: "Pantalla" } },
      { concepto: "Pantalla original", importe: 169, tipo: { grupo: "Pantalla" }, elegida: true },
      { concepto: "Cristal templado", importe: 10, tipo: "opcional", elegida: true },
    ],
  },
  portatil: {
    descripcion: "Portátil Lenovo Legion 5",
    averia: "No da imagen; enciende y los ventiladores giran.",
    reparacion: "Reballing del chip gráfico.",
    lineas: [
      { concepto: "Reballing del chip gráfico", importe: 120, tipo: "obligatoria" },
      { concepto: "Ampliación a 16 GB de RAM", importe: 55, tipo: "opcional" },
    ],
  },
  switch: {
    descripcion: "Nintendo Switch OLED",
    averia: "No carga; el conector USB-C está flojo.",
    reparacion: "Cambio del conector USB-C.",
    lineas: [{ concepto: "Cambio del conector USB-C", importe: 60, tipo: "obligatoria" }],
  },
  xbox: {
    descripcion: "Consola Xbox Series X",
    averia: "Sin señal por HDMI.",
    reparacion: "Sustitución del puerto HDMI y del chip retimer.",
    lineas: [
      { concepto: "Sustitución del puerto HDMI", importe: 75, tipo: "obligatoria" },
      { concepto: "Chip retimer HDMI", importe: 40, tipo: "opcional", elegida: true },
    ],
  },
  amplificador: {
    descripcion: "Amplificador Yamaha A-S501",
    averia: "Zumbido en el canal izquierdo.",
    reparacion: "Cambio de condensadores de la etapa de potencia.",
    lineas: [
      { concepto: "Condensadores de la etapa de potencia", importe: 95, tipo: "obligatoria" },
      { concepto: "Limpieza de potenciómetros", importe: 20, tipo: "opcional", elegida: true },
    ],
  },
  macbook: {
    descripcion: "MacBook Air M1",
    averia: "Varias teclas no responden tras derramar café.",
    reparacion: "Sustitución del teclado y limpieza de la placa.",
    lineas: [
      { concepto: "Limpieza por ultrasonidos de la placa", importe: 45, tipo: "obligatoria" },
      { concepto: "Sustitución del teclado", importe: 160, tipo: "obligatoria" },
    ],
  },
  recreativa: {
    descripcion: "Placa arcade Jamma (recreativa de bar)",
    averia: "Imagen con rayas y sin sonido.",
    reparacion: "Reparación de la etapa de vídeo y del amplificador de audio.",
    lineas: [
      { concepto: "Reparación de la etapa de vídeo", importe: 110, tipo: "obligatoria" },
      { concepto: "Amplificador de audio", importe: 35, tipo: "obligatoria" },
    ],
  },
  lavadora: {
    descripcion: "Placa electrónica de lavadora Balay",
    averia: "La lavadora no arranca; parpadean todos los pilotos.",
    reparacion: "Reparación del relé y del regulador de la placa.",
    lineas: [{ concepto: "Reparación de la placa de control", importe: 70, tipo: "obligatoria" }],
  },
} satisfies Record<string, Aparato>;

type ClaveAparato = keyof typeof APARATOS;

type OrdenDemo = {
  taller: ClaveTaller;
  aparato: ClaveAparato;
  estado: EstadoOrden;
  /** Días que hace que entró. */
  entrada: number;
  /** Días que hace que salió (solo entregadas). */
  salida?: number;
  numSerie: string;
  refCliente?: string;
  precintos?: string[];
  nota?: string;
};

// Órdenes recientes: una o dos por estado, para que el listado, los filtros
// y el portal tengan de todo.
const ORDENES_RECIENTES: OrdenDemo[] = [
  { taller: "atlantico", aparato: "ps5", estado: "entrada", entrada: 0, numSerie: "E01-4471982", refCliente: "EA-2210", precintos: ["P-30412"] },
  { taller: "tecnosur", aparato: "iphone", estado: "entrada", entrada: 1, numSerie: "F2LXK9Q1P7", refCliente: "TS-881" },
  { taller: "atlantico", aparato: "tv", estado: "presupuestado", entrada: 3, numSerie: "0A3L3NBR400212", refCliente: "EA-2207" },
  { taller: "norte", aparato: "portatil", estado: "presupuestado", entrada: 4, numSerie: "PF3K8ZQW", refCliente: "SN-145" },
  { taller: "atlantico", aparato: "xbox", estado: "aceptado", entrada: 6, numSerie: "021547393416", refCliente: "EA-2201", precintos: ["P-30388"] },
  { taller: "digital", aparato: "amplificador", estado: "en_reparacion", entrada: 8, numSerie: "Y7720519", refCliente: "DC-5532", nota: "Pedido el kit de condensadores Nichicon, llega el jueves." },
  { taller: "atlantico", aparato: "switch", estado: "en_reparacion", entrada: 9, numSerie: "XTW70012345678", refCliente: "EA-2196", precintos: ["P-30371", "P-30372"] },
  { taller: "tecnosur", aparato: "macbook", estado: "terminado", entrada: 12, numSerie: "C02FK3XYQ6L4", refCliente: "TS-874" },
  { taller: "atlantico", aparato: "recreativa", estado: "rechazado", entrada: 14, numSerie: "JAMMA-0193", refCliente: "EA-2188" },
  { taller: "norte", aparato: "lavadora", estado: "sin_reparacion", entrada: 15, numSerie: "WAJ24006ES-77", refCliente: "SN-139", nota: "Placa quemada por subida de tensión; no hay repuesto." },
  { taller: "digital", aparato: "tv", estado: "devolucion", entrada: 20, numSerie: "0A3L3NBR400978", refCliente: "DC-5518" },
  // Mismo nº de serie que una entregada del histórico: la ficha enseña el
  // aviso de posible garantía.
  { taller: "atlantico", aparato: "ps5", estado: "presupuestado", entrada: 2, numSerie: "E01-3398120", refCliente: "EA-2209", nota: "Ya vino en primavera por lo mismo: revisar si entra en garantía." },
];

// Histórico de entregadas repartido en el último año, para que el resumen
// mensual y su gráfico tengan los 12 meses con datos.
const ROTACION_APARATOS: ClaveAparato[] = ["iphone", "ps5", "switch", "xbox", "tv", "portatil", "amplificador", "macbook"];
const ROTACION_TALLERES: ClaveTaller[] = ["atlantico", "tecnosur", "atlantico", "norte", "digital"];

const ORDENES_ENTREGADAS: OrdenDemo[] = Array.from({ length: 34 }, (_, i) => {
  const entrada = 18 + i * 10;
  return {
    taller: ROTACION_TALLERES[i % ROTACION_TALLERES.length],
    aparato: ROTACION_APARATOS[i % ROTACION_APARATOS.length],
    estado: "entregado" as const,
    entrada,
    salida: entrada - 6,
    numSerie: i === 9 ? "E01-3398120" : `HS-${String(48210 + i * 37)}`,
    refCliente: `R-${1000 + i}`,
    precintos: i % 3 === 0 ? [`P-${29000 + i * 11}`] : undefined,
  };
});

// --- Historia de estados -----------------------------------------------------

const CAMINO: Record<EstadoOrden, EstadoOrden[]> = {
  entrada: ["entrada"],
  presupuestado: ["entrada", "presupuestado"],
  aceptado: ["entrada", "presupuestado", "aceptado"],
  en_reparacion: ["entrada", "presupuestado", "aceptado", "en_reparacion"],
  terminado: ["entrada", "presupuestado", "aceptado", "en_reparacion", "terminado"],
  entregado: ["entrada", "presupuestado", "aceptado", "en_reparacion", "terminado", "entregado"],
  rechazado: ["entrada", "presupuestado", "rechazado"],
  devolucion: ["entrada", "presupuestado", "rechazado", "devolucion"],
  punto_limpio: ["entrada", "presupuestado", "rechazado", "punto_limpio"],
  sin_reparacion: ["entrada", "sin_reparacion"],
};

const ACEPTADOS: EstadoOrden[] = ["aceptado", "en_reparacion", "terminado", "entregado"];
const RECHAZADOS: EstadoOrden[] = ["rechazado", "devolucion", "punto_limpio"];

// --- Utilidades ----------------------------------------------------------------

function fechaHaceDias(dias: number) {
  const fecha = new Date(`${hoyEnCanarias()}T12:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() - dias);
  return fecha.toISOString().slice(0, 10);
}

// Momento del paso `indice` de la historia, repartido entre la entrada y la
// salida (o hoy).
function momentoPaso(orden: OrdenDemo, indice: number, pasos: number) {
  const fin = orden.salida ?? 0;
  const dias = pasos > 1 ? orden.entrada - ((orden.entrada - fin) * indice) / (pasos - 1) : orden.entrada;
  const fecha = new Date(`${fechaHaceDias(Math.floor(dias))}T09:30:00Z`);
  fecha.setUTCHours(9 + indice * 2);
  return fecha.toISOString();
}

function comprobar<T>(resultado: { data: T; error: unknown }, que: string): NonNullable<T> {
  if (resultado.error) {
    throw new Error(`${que}: ${JSON.stringify(resultado.error)}`);
  }
  return resultado.data as NonNullable<T>;
}

// --- Carga -----------------------------------------------------------------

async function asegurarTalleres(cliente: Cliente) {
  const ids = {} as Record<ClaveTaller, string>;
  for (const { clave, ...datos } of TALLERES) {
    const fila: FilaTaller = { ...datos, activo: true };
    const existente = comprobar(
      await cliente.from("talleres").select("id").eq("nombre", fila.nombre).maybeSingle(),
      `buscar ${fila.nombre}`,
    );
    if (existente) {
      comprobar(
        await cliente.from("talleres").update(fila).eq("id", existente.id),
        `actualizar ${fila.nombre}`,
      );
      ids[clave] = existente.id;
    } else {
      const nuevo = comprobar(
        await cliente.from("talleres").insert(fila).select("id").single(),
        `crear ${fila.nombre}`,
      );
      ids[clave] = nuevo.id;
    }
  }
  return ids;
}

async function crearOrden(
  cliente: Cliente,
  orden: OrdenDemo,
  tallerId: string,
  idsUsuarios: { admin: string; taller: string },
) {
  const aparato: Aparato = APARATOS[orden.aparato];
  const entregada = orden.estado === "entregado";
  const aceptada = ACEPTADOS.includes(orden.estado);
  const lineasElegidas = aparato.lineas.filter((l) => l.tipo === "obligatoria" || l.elegida);
  const total = lineasElegidas.reduce((suma, l) => suma + l.importe, 0);

  const nueva = comprobar(
    await cliente
      .from("ordenes")
      .insert({
        taller_id: tallerId,
        ref_cliente: orden.refCliente ?? null,
        fecha_entrada: fechaHaceDias(orden.entrada),
        descripcion: aparato.descripcion,
        num_serie: orden.numSerie,
        averia: aparato.averia,
        reparacion: aceptada ? aparato.reparacion : null,
        estado: orden.estado,
        fecha_salida: entregada && orden.salida !== undefined ? fechaHaceDias(orden.salida) : null,
        monto_final: entregada ? total : null,
        creado_en: momentoPaso(orden, 0, 1),
      })
      .select("id")
      .single(),
    "crear orden",
  );

  // El trigger apunta un evento con la hora actual; se sustituye por la
  // historia completa con fechas creíbles.
  const camino = CAMINO[orden.estado];
  comprobar(await cliente.from("orden_eventos").delete().eq("orden_id", nueva.id), "limpiar eventos");
  comprobar(
    await cliente.from("orden_eventos").insert(
      camino.map((estado, i) => ({
        orden_id: nueva.id,
        estado,
        creado_por: estado === "aceptado" || estado === "rechazado" ? idsUsuarios.taller : idsUsuarios.admin,
        creado_en: momentoPaso(orden, i, camino.length),
      })),
    ),
    "crear historial",
  );

  if (orden.precintos?.length) {
    comprobar(
      await cliente.from("precintos").insert(orden.precintos.map((codigo) => ({ orden_id: nueva.id, codigo }))),
      "crear precintos",
    );
  }

  if (orden.nota) {
    comprobar(await cliente.from("ordenes_notas").insert({ orden_id: nueva.id, nota: orden.nota }), "crear nota");
  }

  if (!camino.includes("presupuestado")) return;

  const rechazada = RECHAZADOS.includes(orden.estado);
  const indicePresupuestado = camino.indexOf("presupuestado");
  const presupuesto = comprobar(
    await cliente
      .from("presupuestos")
      .insert({
        orden_id: nueva.id,
        estado: aceptada ? "aceptado" : rechazada ? "rechazado" : "pendiente",
        enviado_en: momentoPaso(orden, indicePresupuestado, camino.length),
        respondido_en: aceptada || rechazada ? momentoPaso(orden, indicePresupuestado + 1, camino.length) : null,
        respondido_por: aceptada || rechazada ? idsUsuarios.taller : null,
        // Igual que en producción: al rechazar, el total queda a 0.
        total_aceptado: aceptada ? total : rechazada ? 0 : null,
      })
      .select("id")
      .single(),
    "crear presupuesto",
  );

  comprobar(
    await cliente.from("presupuesto_lineas").insert(
      aparato.lineas.map((linea, i) => ({
        presupuesto_id: presupuesto.id,
        concepto: linea.concepto,
        importe: linea.importe,
        obligatoria: linea.tipo === "obligatoria",
        grupo: typeof linea.tipo === "object" ? linea.tipo.grupo : null,
        seleccionada: aceptada && (linea.tipo === "obligatoria" || Boolean(linea.elegida)),
        orden_visual: i,
      })),
    ),
    "crear líneas",
  );
}

async function main() {
  const entorno = cargarEntornoE2E();
  // Accesos de admin y servicio técnico de .env.test.local.
  await preparar();

  const cliente: Cliente = createClient<Database>(
    entorno.NEXT_PUBLIC_SUPABASE_URL,
    entorno.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data: usuarios, error } = await cliente.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  const idDe = (email: string) => {
    const usuario = usuarios.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (!usuario) throw new Error(`No existe el usuario ${email}`);
    return usuario.id;
  };
  const idsUsuarios = { admin: idDe(entorno.E2E_ADMIN_EMAIL), taller: idDe(entorno.E2E_TALLER_EMAIL) };

  console.log("Borrando las órdenes del proyecto de pruebas…");
  comprobar(await cliente.from("ordenes").delete().not("id", "is", null), "borrar órdenes");

  const idsTalleres = await asegurarTalleres(cliente);
  comprobar(
    await cliente
      .from("perfiles")
      .update({ taller_id: idsTalleres.atlantico, nombre: "Electro Atlántico" })
      .eq("id", idsUsuarios.taller),
    "asociar el acceso de servicio técnico",
  );
  // En el historial de las fichas sale el nombre de quien hizo cada cambio.
  comprobar(
    await cliente.from("perfiles").update({ nombre: "Alpha Electrónica" }).eq("id", idsUsuarios.admin),
    "nombrar el acceso de admin",
  );

  // Primero las más antiguas, para que los números de orden vayan en orden.
  const ordenes = [...ORDENES_ENTREGADAS, ...ORDENES_RECIENTES].sort((a, b) => b.entrada - a.entrada);
  for (const orden of ordenes) {
    await crearOrden(cliente, orden, idsTalleres[orden.taller], idsUsuarios);
  }

  console.log(
    `Listo: ${ordenes.length} órdenes de ${TALLERES.length} servicios técnicos. ` +
      `El acceso ${entorno.E2E_TALLER_EMAIL} ve las de Electro Atlántico.`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
