"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Globe, TrendingUp, Wrench } from "lucide-react";
import isotipo from "@/assets/images/marca/isotipo.webp";
import logo from "@/assets/images/marca/logo.webp";
import { logout } from "@/lib/auth/actions";
import { BotonCerrarSesion } from "./boton-cerrar-sesion";

const ENLACES = [
  { href: "/admin/ordenes", label: "Órdenes", icono: ClipboardList },
  { href: "/admin/talleres", label: "Servicios técnicos", icono: Wrench },
  { href: "/admin/resumen", label: "Resumen", icono: TrendingUp },
];

export function BarraLateral({ onNavegar }: { onNavegar?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-admin-surface">
      <div className="border-b border-slate-100 px-5 py-6">
        <Image src={logo} alt="Alpha Electrónica" className="h-auto w-32" priority />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-4">
        {ENLACES.map(({ href, label, icono: Icono }) => {
          const activo = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavegar}
              className={
                activo
                  ? "flex items-center gap-2 rounded-md border-l-[3px] border-brand-primary bg-brand-primary-subtle px-2.5 py-2 text-sm font-semibold text-brand-primary"
                  : "flex items-center gap-2 rounded-md border-l-[3px] border-transparent px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-50"
              }
            >
              <Icono className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 px-3 py-4">
        <div className="flex items-center gap-1.5 py-2">
          <Image src={isotipo} alt="" className="h-5 w-auto shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">Administrador</p>
            <p className="truncate text-xs text-slate-500">Panel interno</p>
          </div>
        </div>

        <Link
          href="/"
          onClick={onNavegar}
          className="flex items-center gap-3 rounded-md border-l-[3px] border-transparent px-3 py-2 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-700"
        >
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
