// Metadatos y datos estructurados de la web pública, a partir de
// config/negocio.ts.
import type { Metadata } from "next";
import { NEGOCIO } from "@/config/negocio";

export const TITULO_SITIO = `${NEGOCIO.nombre} — Reparación electrónica avanzada en Santa Cruz de Tenerife`;

export const DESCRIPCION_SITIO =
  "Taller de reparación electrónica en Santa Cruz de Tenerife especializado en reballing, microsoldadura y reparación a nivel de placa de ordenadores, móviles y consolas. Más de 20 años de experiencia.";

// Imagen para compartir en redes (1200×630, en public/).
const IMAGEN_COMPARTIR = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: `${NEGOCIO.nombre}: reparación electrónica avanzada en Santa Cruz de Tenerife`,
};

export const OPEN_GRAPH_BASE: NonNullable<Metadata["openGraph"]> = {
  type: "website",
  locale: "es_ES",
  siteName: NEGOCIO.nombre,
  images: [IMAGEN_COMPARTIR],
};

// Metadatos de una página pública. Next sustituye el bloque openGraph entero
// del layout cuando una página define el suyo, así que se repite aquí la
// base (nombre del sitio, idioma, imagen) para no perderla.
export function metadataPagina({
  titulo,
  descripcion,
  absoluto = false,
}: {
  titulo: string;
  descripcion: string;
  /** true: el título se usa tal cual, sin añadir " | Alpha Electrónica". */
  absoluto?: boolean;
}): Metadata {
  return {
    title: absoluto ? { absolute: titulo } : titulo,
    description: descripcion,
    openGraph: { ...OPEN_GRAPH_BASE, title: titulo, description: descripcion },
  };
}

const DIAS_LABORABLES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// Datos estructurados (schema.org) del negocio para los resultados de
// búsqueda locales.
export function datosEstructuradosNegocio() {
  const { direccion, horario } = NEGOCIO;

  return {
    "@context": "https://schema.org",
    "@type": "ElectronicsRepairShop",
    name: NEGOCIO.nombre,
    description:
      "Taller de reparación electrónica en Santa Cruz de Tenerife especializado en reballing, microsoldadura y reparación a nivel de placa de ordenadores, móviles y consolas, además de restauración y fabricación de máquinas recreativas/arcade y reparación de pinball.",
    url: NEGOCIO.url,
    image: `${NEGOCIO.url}${IMAGEN_COMPARTIR.url}`,
    telephone: NEGOCIO.telefonoInternacional,
    email: NEGOCIO.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${direccion.calle}, ${direccion.barrio}`,
      addressLocality: direccion.localidad,
      postalCode: direccion.codigoPostal,
      addressRegion: direccion.region,
      addressCountry: direccion.pais,
    },
    openingHoursSpecification: horario.tramos.map((tramo) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DIAS_LABORABLES,
      opens: tramo.abre,
      closes: tramo.cierra,
    })),
    areaServed: [
      { "@type": "City", name: "Santa Cruz de Tenerife" },
      { "@type": "AdministrativeArea", name: "Tenerife" },
    ],
    sameAs: [NEGOCIO.redes.facebook, NEGOCIO.redes.instagram],
  };
}

// JSON para incrustar en un <script>: se escapa "<" para que ningún texto
// pueda cerrar la etiqueta antes de tiempo.
export function jsonParaScript(datos: unknown) {
  return JSON.stringify(datos).replace(/</g, "\\u003c");
}
