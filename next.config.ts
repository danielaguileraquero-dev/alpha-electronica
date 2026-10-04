import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 90 se usa en las fotos de fondo de los heros; 75 es el valor por defecto.
    qualities: [75, 90],
  },
};

export default nextConfig;
