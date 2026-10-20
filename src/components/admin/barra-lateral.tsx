"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Globe, ShieldCheck, TrendingUp, Wrench } from "lucide-react";
import logo from "@/assets/images/marca/logo-footer.webp";
import { logout } from "@/lib/auth/actions";
import { BotonCerrarSesion } from "./boton-cerrar-sesion";
import { CLASES_ENLACE_SECUNDARIO } from "./estilos-panel";

const ENLACES = [
  { href: "/admin/ordenes", label: "Órdenes", icono: ClipboardList },
  { href: "/admin/talleres", label: "Servicios técnicos", icono: Wrench },
  { href: "/admin/resumen", label: "Resumen", icono: TrendingUp },
];

// Mismo negro que el pie de la web pública, para que panel y web se vean como
// un solo producto. El apartado activo se marca con el rojo de marca.
export function BarraLateral({ onNavegar }: { onNavegar?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-neutral-950">
      <div className="px-5 pt-6 pb-5">
        <Image src={logo} alt="Alpha Electrónica" className="h-auto w-32" priority />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-2">
        {ENLACES.map(({ href, label, icono: Icono }) => {
          const activo = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavegar}
              aria-current={activo ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                activo
                  ? "bg-white/10 font-medium text-white"
                  : "text-neutral-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {activo && (
                <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand-primary" />
              )}
              <Icono className={`h-4 w-4 shrink-0 ${activo ? "text-brand-primary" : ""}`} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-3 py-4">
        <div className="mb-2 flex items-center gap-3 px-3 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
            <ShieldCheck className="h-4 w-4 text-neutral-300" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">Administrador</p>
            <p className="truncate text-xs text-neutral-500">Panel interno</p>
          </div>
        </div>

        <Link href="/" onClick={onNavegar} className={CLASES_ENLACE_SECUNDARIO}>
          <Globe className="h-4 w-4 shrink-0" />
          Volver a la web
        </Link>

        <form action={logout}>
          <BotonCerrarSesion />
        </form>
      </div>
    </div>
  );
}
