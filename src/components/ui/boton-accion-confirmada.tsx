"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DialogoConfirmacion } from "./dialogo-confirmacion";

type BotonAccionConfirmadaProps = {
  etiqueta: string;
  etiquetaPendiente: string;
  /** Si se indica, se pide confirmación con este mensaje antes de ejecutar. */
  confirmar?: string;
  tituloConfirmar?: string;
  peligro?: boolean;
  accion: () => Promise<{ error: string | null }>;
  claseBase: string;
};

// Botón que ejecuta una Server Action (con confirmación opcional), muestra
// su error y refresca la página al terminar.
export function BotonAccionConfirmada({
  etiqueta,
  etiquetaPendiente,
  confirmar,
  tituloConfirmar,
  peligro = false,
  accion,
  claseBase,
}: BotonAccionConfirmadaProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);

  async function ejecutar() {
    setPending(true);
    setError(null);
    const resultado = await accion();
    setPending(false);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }
    setDialogoAbierto(false);
    router.refresh();
  }

  function alPulsar() {
    if (confirmar) {
      setError(null);
      setDialogoAbierto(true);
      return;
    }
    ejecutar();
  }

  function cerrarDialogo() {
    setDialogoAbierto(false);
    setError(null);
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={alPulsar}
        disabled={pending}
        className={claseBase}
        aria-busy={pending}
      >
        {pending ? etiquetaPendiente : etiqueta}
      </button>
      {error && !dialogoAbierto && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      {confirmar && (
        <DialogoConfirmacion
          abierto={dialogoAbierto}
          titulo={tituloConfirmar ?? etiqueta}
          pending={pending}
          peligro={peligro}
          error={dialogoAbierto ? error : null}
          etiquetaConfirmar={etiqueta}
          etiquetaConfirmarPendiente={etiquetaPendiente}
          onConfirmar={ejecutar}
          onCancelar={cerrarDialogo}
        >
          <p>{confirmar}</p>
        </DialogoConfirmacion>
      )}
    </div>
  );
}
