"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import "./globals.css";

// Último recurso: un error en el layout raíz. Sustituye a toda la página,
// así que lleva su propio <html> y <body>.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center font-sans">
        <h1 className="text-xl font-semibold text-neutral-900">Algo ha ido mal</h1>
        <p className="text-sm text-neutral-500">
          Ha ocurrido un error inesperado. Puedes intentarlo de nuevo.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Reintentar
        </button>
      </body>
    </html>
  );
}
