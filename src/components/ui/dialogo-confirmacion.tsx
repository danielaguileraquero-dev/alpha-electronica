"use client";

import { useEffect, useRef } from "react";

type DialogoConfirmacionProps = {
  abierto: boolean;
  titulo: string;
  /** Mensaje o contenido propio (p. ej. el desglose de un presupuesto). */
  children: React.ReactNode;
  etiquetaConfirmar: string;
  etiquetaConfirmarPendiente: string;
  etiquetaCancelar?: string;
  pending?: boolean;
  peligro?: boolean;
  error?: string | null;
  /** Desactivar cuando el contenido trae su propio campo y debe llevarse el
   *  foco al abrir (p. ej. un textarea). */
  enfocarCancelarAlAbrir?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
};

// Se cierra con Escape o con clic en el fondo, salvo mientras la acción está
// en curso, para no dejarla a medias.
export function DialogoConfirmacion({
  abierto,
  titulo,
  children,
  etiquetaConfirmar,
  etiquetaConfirmarPendiente,
  etiquetaCancelar = "Cancelar",
  pending = false,
  peligro = false,
  error,
  enfocarCancelarAlAbrir = true,
  onConfirmar,
  onCancelar,
}: DialogoConfirmacionProps) {
  const cancelarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (abierto && enfocarCancelarAlAbrir) {
      cancelarRef.current?.focus();
    }
  }, [abierto, enfocarCancelarAlAbrir]);

  useEffect(() => {
    if (!abierto) return;
    function alPulsarTecla(e: KeyboardEvent) {
      if (e.key === "Escape" && !pending) onCancelar();
    }
    window.addEventListener("keydown", alPulsarTecla);
    return () => window.removeEventListener("keydown", alPulsarTecla);
  }, [abierto, pending, onCancelar]);

  if (!abierto) return null;

  function cerrar() {
    if (pending) return;
    onCancelar();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={cerrar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialogo-confirmacion-titulo"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-lg bg-white p-4 shadow-lg"
      >
        <h2 id="dialogo-confirmacion-titulo" className="text-base font-semibold text-slate-900">
          {titulo}
        </h2>

        <div className="mt-2 flex flex-col gap-2 text-sm text-slate-700">{children}</div>

        {error && (
          <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            ref={cancelarRef}
            onClick={cerrar}
            disabled={pending}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {etiquetaCancelar}
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={pending}
            className={`rounded-md px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 ${
              peligro ? "bg-red-700 hover:bg-red-800" : "bg-slate-900 hover:bg-slate-800"
            }`}
          >
            {pending ? etiquetaConfirmarPendiente : etiquetaConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
