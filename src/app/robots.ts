import type { MetadataRoute } from "next";
import { NEGOCIO } from "@/config/negocio";

// El panel y el portal son privados: no se indexan.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/estado-reparacion"],
    },
    sitemap: `${NEGOCIO.url}/sitemap.xml`,
  };
}
