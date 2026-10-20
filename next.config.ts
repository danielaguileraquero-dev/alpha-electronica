import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Las fotos del aparato se suben con una Server Action (hasta 8 MB cada
      // una); el límite por defecto es 1 MB.
      bodySizeLimit: "9mb",
    },
  },
  images: {
    // 90 se usa en las fotos de fondo de los heros; 75 es el valor por defecto.
    qualities: [75, 90],
  },
};

export default nextConfig;
