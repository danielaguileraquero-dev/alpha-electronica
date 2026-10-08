"use client";

import { useFormStatus } from "react-dom";

export function BotonCerrarSesion() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="text-sm text-slate-500 hover:text-slate-900 disabled:opacity-50"
    >
      {pending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
