"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DialogoConfirmacion } from "@/components/ui/dialogo-confirmacion";
import { decidirDestino } from "../actions";

type Destino = "recoge" | "tira";

// Tras rechazar el presupuesto, el servicio técnico decide si recoge el
// aparato o se lleva al punto limpio. Lo segundo es irreversible.
export function DecidirDestino({ ordenId }: { ordenId: string }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState<Destino | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogo, setDialogo] = useState<Destino | null>(null);

  function abrirDialogo(destino: Destino) {
    setError(null);
    setDialogo(destino);
  }

  function cerrarDialogo() {
    setDialogo(null);
    setError(null);
  }

  async function confirmar(destino: Destino) {
    setEnviando(destino);
    setError(null);
    const resultado = await decidirDestino(ordenId, destino === "recoge");
    setEnviando(null);

    if (resultado.error) {
      setError(resultado.error);
      return;
    }
    setDialogo(null);
    router.refresh();
  }

  return (
    <div className="rounded-lg border-2 border-orange-400 bg-orange-50 p-4">
      <h2 className="text-lg font-semibold text-orange-900">¿Qué hacemos con el aparato?</h2>
      <p className="mb-4 text-sm text-orange-800">
        Como no se ha aceptado el presupuesto, indícanos si vienes a recogerlo o prefieres que lo
        llevemos al punto limpio.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => abrirDialogo("recoge")}
          disabled={enviando !== null}
          className="rounded-md bg-green-700 px-4 py-4 text-base font-semibold text-white hover:bg-green-800 disabled:opacity-50"
        >
          {enviando === "recoge" ? "Confirmando..." : "Lo recojo"}
        </button>
        <button
          type="button"
          onClick={() => abrirDialogo("tira")}
          disabled={enviando !== null}
          className="rounded-md border-2 border-red-300 bg-white px-4 py-4 text-base font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          {enviando === "tira" ? "Confirmando..." : "Tíralo a punto limpio"}
        </button>
      </div>

      <DialogoConfirmacion
        abierto={dialogo === "recoge"}
        titulo="Lo recojo"
        pending={enviando === "recoge"}
        error={dialogo === "recoge" ? error : null}
        etiquetaConfirmar="Confirmar"
        etiquetaConfirmarPendiente="Confirmando..."
        onConfirmar={() => confirmar("recoge")}
        onCancelar={cerrarDialogo}
      >
        <p>¿Confirmas que vas a recoger el aparato?</p>
      </DialogoConfirmacion>

      <DialogoConfirmacion
        abierto={dialogo === "tira"}
        titulo="Tirarlo a punto limpio"
        pending={enviando === "tira"}
        error={dialogo === "tira" ? error : null}
        peligro
        etiquetaConfirmar="Tirarlo a punto limpio"
        etiquetaConfirmarPendiente="Confirmando..."
        onConfirmar={() => confirmar("tira")}
        onCancelar={cerrarDialogo}
      >
        <p className="font-semibold text-red-700">Esto es irreversible.</p>
        <p>El aparato se destruirá en el punto limpio y no se podrá recuperar.</p>
      </DialogoConfirmacion>
    </div>
  );
}
