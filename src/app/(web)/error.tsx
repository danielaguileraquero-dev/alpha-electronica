"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function WebError({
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
    <div className="mx-auto flex w-[90%] max-w-[1600px] flex-col items-center gap-3 py-16 text-center">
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
    </div>
  );
}
