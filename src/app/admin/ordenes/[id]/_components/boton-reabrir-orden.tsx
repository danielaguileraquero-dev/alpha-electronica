"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DialogoConfirmacion } from "@/components/ui/dialogo-confirmacion";
import { CLASES_ETIQUETA, CLASES_INPUT } from "@/components/ui/estilos-formulario";
import { ESTADOS_ORDEN } from "@/lib/ordenes/estados";
import { reabrirOrden } from "../actions";

export function BotonReabrirOrden({ ordenId }: { ordenId: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const motivoRef = useRef<HTMLTextAreaElement>(null);

  // El diálogo enfoca "Cancelar" por defecto; aquí el foco va al motivo,
  // que es lo que hay que rellenar.
  useEffect(() => {
    if (abierto) motivoRef.current?.focus();
  }, [abierto]);

  function abrir() {
    setMotivo("");
    setError(null);
    setAbierto(true);
  }

  async function confirmar() {
    if (!motivo.trim()) {
      setError("El motivo es obligatorio.");
      return;
    }

    setPending(true);
    setError(null);
    const resultado = await reabrirOrden(ordenId, motivo);
    setPending(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }
    setAbierto(false);
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Reabrir orden
      </button>

      <DialogoConfirmacion
        abierto={abierto}
        titulo="Reabrir orden"
        pending={pending}
        enfocarCancelarAlAbrir={false}
        etiquetaConfirmar="Confirmar reabrir"
        etiquetaConfirmarPendiente="Reabriendo..."
        onConfirmar={confirmar}
        onCancelar={() => setAbierto(false)}
      >
        <p className="text-sm text-slate-500">
          La orden volverá a &quot;{ESTADOS_ORDEN.entrada.etiqueta}&quot;. Indica el motivo (por
          ejemplo, &quot;se lo pensó y volvió&quot;).
        </p>

        <label htmlFor="motivo-reabrir" className={`mt-1 block ${CLASES_ETIQUETA}`}>
          Motivo *
        </label>
        <textarea
          id="motivo-reabrir"
          ref={motivoRef}
          rows={3}
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          disabled={pending}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "error-motivo-reabrir" : undefined}
          className={`mt-1 w-full disabled:opacity-50 ${CLASES_INPUT}`}
        />
        {error && (
          <p id="error-motivo-reabrir" role="alert" className="mt-1 text-sm text-red-700">
            {error}
          </p>
        )}
      </DialogoConfirmacion>
    </>
  );
}
