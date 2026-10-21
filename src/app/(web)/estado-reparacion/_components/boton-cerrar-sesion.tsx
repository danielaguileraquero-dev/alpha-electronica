"use client";

import { LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";

export function BotonCerrarSesion() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-md border border-white/20 px-3 py-2 text-sm text-neutral-200 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
    >
      <LogOut className="h-4 w-4" />
      {pending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
