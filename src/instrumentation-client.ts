import * as Sentry from "@sentry/nextjs";
import { OPCIONES_SENTRY } from "@/lib/sentry/config";

// Errores del navegador (componentes de cliente).
Sentry.init(OPCIONES_SENTRY);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
