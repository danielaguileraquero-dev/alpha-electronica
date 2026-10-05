"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASES_BOTON_PRINCIPAL } from "@/components/ui/estilos-formulario";
import { crearAcceso } from "../actions";
import { CredencialesNuevas } from "./credenciales-nuevas";

export function BotonCrearAcceso({ tallerId, email }: { tallerId: string; email: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);

  async function crear() {
    setPending(true);
    setError(null);
    const resultado = await crearAcceso(tallerId);
    setPending(false);

    if (resultado.error || !resultado.password) {
      setError(resultado.error ?? "No se pudo crear el acceso.");
      return;
    }

    setPassword(resultado.password);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" onClick={crear} disabled={pending} className={CLASES_BOTON_PRINCIPAL}>
        {pending ? "Creando..." : `Crear acceso con ${email}`}
      </button>

      {error && <p className="text-xs text-red-700">{error}</p>}

      {password && (
        <div className="mt-2 w-full">
          <CredencialesNuevas email={email} password={password} />
        </div>
      )}
    </div>
  );
}
