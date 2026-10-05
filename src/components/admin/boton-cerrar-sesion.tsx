"use client";

import { LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";

export function BotonCerrarSesion() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center gap-3 rounded-md border-l-[3px] border-transparent px-3 py-2 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50"
    >
      <LogOut className="h-4 w-4 shrink-0" />
      {pending ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
