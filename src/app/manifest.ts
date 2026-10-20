import type { MetadataRoute } from "next";
import { NEGOCIO } from "@/config/negocio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NEGOCIO.nombre,
    short_name: NEGOCIO.nombre,
    icons: [
      { src: "/web-app-manifest-192x192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/web-app-manifest-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    theme_color: "#dc2626",
    background_color: "#ffffff",
    display: "standalone",
  };
}
