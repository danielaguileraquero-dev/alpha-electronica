"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, LogIn } from "lucide-react";
import { rutaInicio } from "@/lib/auth/rutas";
import { ModalLogin } from "./modal-login";

type Rol = "admin" | "cliente" | null;

const VARIANTES = {
  // Banda oscura de la home: botón rojo grande.
  banda: {
    clases:
      "inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-brand-primary px-8 py-5 text-base font-medium text-white transition-colors hover:bg-brand-primary-hover",
    icono: <Lock className="h-5 w-5" />,
  },
  // Sobre la foto de un hero.
  hero: {
    clases:
      "inline-flex items-center justify-center gap-2 rounded-md border border-neutral-400 px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-white/10",
    icono: <LogIn className="h-5 w-5" />,
  },
  // Dentro de una tarjeta clara.
  tarjeta: {
    clases:
      "inline-flex items-center justify-center gap-2 rounded-md border border-neutral-300 px-5 py-3 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100",
    icono: <LogIn className="h-4 w-4" />,
  },
} as const;

// "Acceder al portal": con sesión lleva directamente a la zona de cada rol;
// sin sesión abre el modal de login (igual que el botón del navbar).
export function BotonAccesoPortal({
  rol,
  variante,
}: {
  rol: Rol;
  variante: keyof typeof VARIANTES;
}) {
  const [loginAbierto, setLoginAbierto] = useState(false);
  const { clases, icono } = VARIANTES[variante];

  if (rol) {
    return (
      <Link href={rutaInicio(rol)} className={clases}>
        {icono}
        Acceder al portal
      </Link>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setLoginAbierto(true)} className={clases}>
        {icono}
        Acceder al portal
      </button>

      <ModalLogin abierto={loginAbierto} onCerrar={() => setLoginAbierto(false)} />
    </>
  );
}
