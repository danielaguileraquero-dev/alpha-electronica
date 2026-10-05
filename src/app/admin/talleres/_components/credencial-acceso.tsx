"use client";

// Solo se usa en /admin/talleres/[id]. No importarlo nunca desde la parte
// pública ni moverlo a src/components: la contraseña de un servicio técnico
// es información interna.

import { useState } from "react";
import { DialogoConfirmacion } from "@/components/ui/dialogo-confirmacion";
import { resetearPassword } from "../actions";
import { mensajeCredenciales, useCopiar } from "./use-copiar";

const OCULTA = "••••••••••••";

type CredencialAccesoProps = {
  accesoId: string;
  email: string;
  passwordInicial: string | null;
};

export function CredencialAcceso({ accesoId, email, passwordInicial }: CredencialAccesoProps) {
  const [password, setPassword] = useState(passwordInicial);
  const [mostrar, setMostrar] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogoAbierto, setDialogoAbierto] = useState(false);
  const { copiado, copiar } = useCopiar<"password" | "mensaje">();

  async function generar() {
    setPending(true);
    setError(null);
    const resultado = await resetearPassword(accesoId);
    setPending(false);

    if (resultado.error || !resultado.password) {
      setError(resultado.error ?? "No se pudo generar la contraseña.");
      return;
    }

    setPassword(resultado.password);
    setMostrar(true);
    setDialogoAbierto(false);
  }

  // Solo se pide confirmación si ya había una contraseña: la primera vez no
  // hay nada que perder.
  function alPulsarGenerar() {
    if (password) {
      setError(null);
      setDialogoAbierto(true);
      return;
    }
    generar();
  }

  function cerrarDialogo() {
    setDialogoAbierto(false);
    setError(null);
  }

  return (
    <div className="flex flex-col items-start gap-1">
      {password ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-amber-100 px-2 py-1 font-mono text-xs text-amber-900">
            {mostrar ? password : OCULTA}
          </span>
          <button
            type="button"
            onClick={() => setMostrar((v) => !v)}
            className="text-xs text-slate-500 hover:text-slate-900"
          >
            {mostrar ? "Ocultar" : "Mostrar"}
          </button>
          <button
            type="button"
            onClick={() => copiar(password, "password")}
            className="text-xs text-slate-500 hover:text-slate-900"
          >
            {copiado === "password" ? "Copiado" : "Copiar"}
          </button>
          <button
            type="button"
            onClick={() => copiar(mensajeCredenciales(email, password), "mensaje")}
            className="text-xs text-slate-500 hover:text-slate-900"
          >
            {copiado === "mensaje" ? "Copiado" : "Copiar mensaje"}
          </button>
        </div>
      ) : (
        <span className="text-xs text-slate-500">No registrada</span>
      )}

      <button
        type="button"
        onClick={alPulsarGenerar}
        disabled={pending}
        className="text-xs font-medium text-slate-600 hover:text-slate-900 disabled:opacity-50"
      >
        {pending ? "Generando..." : password ? "Resetear contraseña" : "Generar contraseña"}
      </button>

      {error && !dialogoAbierto && <p className="text-xs text-red-700">{error}</p>}

      <DialogoConfirmacion
        abierto={dialogoAbierto}
        titulo="Resetear contraseña"
        peligro
        pending={pending}
        error={dialogoAbierto ? error : null}
        etiquetaConfirmar="Resetear contraseña"
        etiquetaConfirmarPendiente="Generando..."
        onConfirmar={generar}
        onCancelar={cerrarDialogo}
      >
        <p>¿Resetear la contraseña de este acceso? La anterior dejará de funcionar.</p>
      </DialogoConfirmacion>
    </div>
  );
}
