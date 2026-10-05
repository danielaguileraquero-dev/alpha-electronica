"use client";

import { useActionState } from "react";
import { login } from "@/lib/auth/actions";
import {
  CLASES_ALERTA_ERROR,
  CLASES_BOTON_PRINCIPAL,
  CLASES_ETIQUETA,
  CLASES_INPUT,
} from "@/components/ui/estilos-formulario";

export function FormularioLogin({ next }: { next: string }) {
  const [error, formAction, pending] = useActionState(login, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className={CLASES_ETIQUETA}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={CLASES_INPUT}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className={CLASES_ETIQUETA}>
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={CLASES_INPUT}
        />
      </div>

      {error && <p className={CLASES_ALERTA_ERROR}>{error}</p>}

      <button type="submit" disabled={pending} className={CLASES_BOTON_PRINCIPAL}>
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
