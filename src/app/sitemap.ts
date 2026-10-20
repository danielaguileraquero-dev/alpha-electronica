import type { MetadataRoute } from "next";
import { NEGOCIO } from "@/config/negocio";

const PAGINAS: { ruta: string; frecuencia: "weekly" | "monthly" | "yearly"; prioridad: number }[] = [
  { ruta: "", frecuencia: "weekly", prioridad: 1 },
  { ruta: "/servicios", frecuencia: "monthly", prioridad: 0.8 },
  { ruta: "/arcade", frecuencia: "monthly", prioridad: 0.8 },
  { ruta: "/servicios-tecnicos", frecuencia: "monthly", prioridad: 0.8 },
  { ruta: "/contacto", frecuencia: "yearly", prioridad: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return PAGINAS.map(({ ruta, frecuencia, prioridad }) => ({
    url: `${NEGOCIO.url}${ruta}`,
    lastModified,
    changeFrequency: frecuencia,
    priority: prioridad,
  }));
}
