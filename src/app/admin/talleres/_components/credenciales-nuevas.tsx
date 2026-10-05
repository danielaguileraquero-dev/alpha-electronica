"use client";

import { mensajeCredenciales, useCopiar } from "./use-copiar";

// Recuadro con el usuario y la contraseña recién creados, para copiarlos y
// enviárselos al servicio técnico.
export function CredencialesNuevas({ email, password }: { email: string; password: string }) {
  const { copiado, copiar } = useCopiar<"mensaje">();

  return (
    <div className="w-full rounded-md bg-amber-50 px-3 py-2 text-left text-sm text-amber-900">
      <p className="text-xs font-semibold tracking-wide text-amber-800 uppercase">
        Credenciales del servicio técnico — información interna, no visible para el cliente
      </p>
      <p className="mt-1 font-mono text-xs">
        {email} / {password}
      </p>
      <button
        type="button"
        onClick={() => copiar(mensajeCredenciales(email, password), "mensaje")}
        className="mt-2 rounded-md border border-amber-300 bg-white px-2 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
      >
        {copiado === "mensaje" ? "Copiado" : "Copiar mensaje para enviar"}
      </button>
    </div>
  );
}
