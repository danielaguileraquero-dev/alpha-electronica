import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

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

// Sentry: sin estas variables solo se integra el SDK (desactivado si no hay
// DSN). Con SENTRY_AUTH_TOKEN, el build sube los source maps para ver los
// errores con el código original.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
});
