"use client";

import { LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";
import { CLASES_ENLACE_SECUNDARIO } from "./estilos-panel";

export function BotonCerrarSesion() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${CLASES_ENLACE_SECUNDARIO} disabled:opacity-50`}
    >
      <LogOut className="h-4 w-4 shrink-0" />
      {pending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
